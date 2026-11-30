import React from 'react';
import { LoginForm } from '@/components/auth/LoginForm';

export const metadata = {
  title: 'Sign In | DocFlow — Client Document Collection',
  description: 'Sign in to your DocFlow accounting workspace.',
};

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8">
      <LoginForm />
    </div>
  );
}
