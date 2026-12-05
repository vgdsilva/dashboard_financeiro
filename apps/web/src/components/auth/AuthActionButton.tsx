import type { ComponentProps } from 'react';

export default function AuthActionButton(props : ComponentProps<'button'>) {
  return (
    <button
      type='button'
      className='cursor-pointer self-end rounded-md bg-emerald-800 px-4.5 py-2.5 text-sm font-bold text-white hover:bg-emerald-900'
      {...props}
    />
  );
}
