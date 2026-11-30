import React from 'react';
import { SignupForm } from '@/components/auth/SignupForm';

export const metadata = {
  title: 'Create Account | DocFlow — Client Document Collection',
  description: 'Create an account for your accounting practice.',
};

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8">
      <SignupForm />
    </div>
  );
}
