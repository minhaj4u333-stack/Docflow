import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const next = request.nextUrl.searchParams.get('next') ?? '/dashboard';

  if (code) {
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const { data: auth } = await supabase.auth.getUser();
      if (auth.user) {
        const membership = await supabase
          .from('organization_members')
          .select('organization_id')
          .eq('user_id', auth.user.id)
          .limit(1)
          .maybeSingle();
        if (!membership.data) {
          const firmName =
            String(auth.user.user_metadata?.firm_name || '').trim() || 'My Accounting Firm';
          const baseSlug = firmName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');
          await supabase.rpc('create_organization', {
            org_name: firmName,
            org_slug: `${baseSlug}-${auth.user.id.slice(0, 8)}`,
          });
        }
      }
      return NextResponse.redirect(new URL(next, request.url));
    }
  }

  return NextResponse.redirect(new URL('/login?auth_error=invalid_or_expired_link', request.url));
}
