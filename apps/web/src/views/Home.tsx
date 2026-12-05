import { Link } from 'react-router-dom';

export default function HomePage() {

  console.log("Dados do Contexto Vigente. Usuario: []")

  return (
    <div className='h-full p-4'>
      <Link to='/auth/logout' className='text-green-700 underline'>Sair</Link>
    </div>
  );
}
