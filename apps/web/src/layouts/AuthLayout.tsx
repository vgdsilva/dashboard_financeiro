import type { ReactNode } from 'react';
import Logo from '@/components/Logo';
import DashboardPreview from '@/components/auth/DashboardPreview';

// Moldura comum das telas de autenticação
export default function AuthLayout({ children } : { children: ReactNode }) {
  return (
    <main className='fixed inset-0 grid grid-cols-2 overflow-auto bg-[#0e0e10] text-left text-white scheme-dark max-[800px]:grid-cols-1'>
      <section className='flex flex-col justify-center px-8 py-10 lg:px-[16%]'>
        <div className='mx-auto w-full max-w-md'>
          <div className='mb-10 flex items-center gap-2.5 text-2xl font-bold'>
            <Logo size={28} />
            Dashboard Financeiro
          </div>
          {children}
        </div>
      </section>

      <section className='min-h-0 overflow-hidden max-[800px]:hidden'>
        <DashboardPreview />
      </section>
    </main>
  );
}
