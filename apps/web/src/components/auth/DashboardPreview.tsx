import type { ReactNode } from 'react';

// Ilustração estática com dados fictícios, desenhada num quadro de 528 x 751
const GREEN = '#4ea62f';
const RED = '#e0342c';
const MUTED = '#6b6b70';
const LINE = '#222225';

function Text({ x, y, children, size = 6, color = '#e5e5e5', bold = false } : { x: number, y: number, children: ReactNode, size?: number, color?: string, bold?: boolean }) {
  return <text x={x} y={y} fontSize={size} fill={color} fontWeight={bold ? 700 : 400}>{children}</text>;
}

function Box({ x, y, width, height, fill = '#0b0b0c', radius = 6 } : { x: number, y: number, width: number, height: number, fill?: string, radius?: number }) {
  return <rect x={x} y={y} width={width} height={height} rx={radius} fill={fill} stroke={LINE} strokeWidth='0.7' />;
}

function Pill({ x, y, label, filled = false } : { x: number, y: number, label: string, filled?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width='32' height='11' rx='5.5' fill={filled ? GREEN : 'none'} stroke={filled ? GREEN : '#55555a'} strokeWidth='0.7' />
      <text x={x + 16} y={y + 7.5} fontSize='4.8' textAnchor='middle' fill='#fff'>{label}</text>
    </g>
  );
}

function Donut({ x, y } : { x: number, y: number }) {
  return (
    <g transform={`rotate(-90 ${x} ${y})`} fill='none' strokeWidth='4'>
      <circle cx={x} cy={y} r='21' stroke={GREEN} pathLength='100' strokeDasharray='60 100' />
      <circle cx={x} cy={y} r='21' stroke={RED} pathLength='100' strokeDasharray='27 100' strokeDashoffset='-60' />
      <circle cx={x} cy={y} r='21' stroke='#d4d4d4' pathLength='100' strokeDasharray='13 100' strokeDashoffset='-87' />
    </g>
  );
}

const ROWS = [
  ['Salário', 'Ganho', '-', 'Pix'],
  ['Aluguel', 'Gasto', 'Moradia', 'Pix'],
  ['Mercado', 'Gasto', 'Alimentação', 'Cartão'],
  ['Tesouro', 'Investimento', '-', 'Pix'],
  ['Freelance', 'Ganho', '-', 'Boleto'],
  ['Uber', 'Gasto', 'Transporte', 'Pix'],
  ['Freelance', 'Ganho', '-', 'Pix'],
  ['Salário', 'Ganho', '-', 'Pix'],
  ['Aluguel', 'Gasto', 'Moradia', 'Pix'],
  ['Mercado', 'Gasto', 'Alimentação', 'Cartão'],
  ['Tesouro', 'Investimento', '-', 'Pix'],
  ['Freelance', 'Ganho', '-', 'Boleto'],
  ['Uber', 'Gasto', 'Transporte', 'Pix'],
  ['Freelance', 'Ganho', '-', 'Pix'],
];

const TYPE_COLOR: Record<string, string> = { Ganho: GREEN, Gasto: RED, Investimento: '#d4d4d4' };

function Table({ x, y, width, rows } : { x: number, y: number, width: number, rows: number }) {
  const columns = [0, 0.24, 0.39, 0.55, 0.7, 0.87].map(p => x + p * width);
  return (
    <g>
      {['Nome', 'Tipo', 'Categoria', 'Método', 'Data', 'Valor'].map((label, i) => <Text key={label} x={columns[i]} y={y} size={4.6} color={MUTED}>{label}</Text>)}
      {ROWS.slice(0, rows).map(([name, type, category, method], i) => {
        const rowY = y + 14 + i * 13.5;
        return (
          <g key={i}>
            <line x1={x - 6} x2={x + width} y1={rowY - 8.5} y2={rowY - 8.5} stroke={LINE} strokeWidth='0.6' />
            <Text x={columns[0]} y={rowY} size={4.6}>{name}</Text>
            <Text x={columns[1]} y={rowY} size={4.4} color={TYPE_COLOR[type]}>● {type}</Text>
            <Text x={columns[2]} y={rowY} size={4.6}>{category}</Text>
            <Text x={columns[3]} y={rowY} size={4.6}>{method}</Text>
            <Text x={columns[4]} y={rowY} size={4.4} color={MUTED}>20 de março</Text>
            <Text x={columns[5]} y={rowY} size={4.6}>R$ 1.750,00</Text>
          </g>
        );
      })}
    </g>
  );
}

function Categories({ x, y } : { x: number, y: number }) {
  return (
    <g>
      <Text x={x} y={y} size={6} bold>Gastos por categoria</Text>
      {([['Moradia', 60], ['Alimentação', 40], ['Saúde', 30], ['Transporte', 20]] as const).map(([name, value], i) => (
        <g key={name}>
          <Text x={x} y={y + 18 + i * 25} size={5}>{name}</Text>
          <Text x={x + 68} y={y + 18 + i * 25} size={5}>{value}%</Text>
          <rect x={x} y={y + 22 + i * 25} width='80' height='3.5' rx='1.75' fill='#1f1f22' />
          <rect x={x} y={y + 22 + i * 25} width={value * 0.8} height='3.5' rx='1.75' fill='#77777c' />
        </g>
      ))}
    </g>
  );
}

function Dashboard({ x, y, height } : { x: number, y: number, height: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <Box x={0} y={0} width={330} height={height} radius={8} />
      <g transform='translate(9 8) scale(0.4)'>
        <path d='M3 7c3-3 6 2 9 0s6-2 9 0M3 13c3-3 6 2 9 0s6-2 9 0M3 19c3-3 6 2 9 0s6-2 9 0' fill='none' stroke={GREEN} strokeWidth='2.5' />
      </g>
      <Text x={22} y={15} size={6.5} bold>dashboard</Text>
      <Text x={66} y={15} size={4.6} color={GREEN}>Dashboard</Text>
      <Text x={99} y={15} size={4.6} color={MUTED}>Transações</Text>
      <Text x={8} y={35} size={7} bold>Dashboard</Text>
      <Box x={8} y={43} width={231} height={42} />
      <Text x={20} y={55} size={4.6} color={MUTED}>Saldo</Text>
      <Text x={14} y={74} size={10} bold>R$ 2.700</Text>
      <Pill x={168} y={65} label='Depósito' filled />
      <Pill x={203} y={65} label='Retirada' />
      {([['Investido', 'R$ 3.500'], ['Receita', 'R$ 8.150'], ['Despesas', 'R$ 2.950']] as const).map(([label, value], i) => (
        <g key={label}>
          <Box x={8 + i * 79} y={91} width={73} height={34} />
          <Text x={16 + i * 79} y={103} size={4.6} color={MUTED}>{label}</Text>
          <Text x={14 + i * 79} y={118} size={6.5} bold>{value}</Text>
        </g>
      ))}
      <Box x={243} y={43} width={80} height={82} />
      <Donut x={279} y={84} />
      <Box x={8} y={131} width={154} height={height - 139} />
      <Text x={14} y={142} size={5.5} bold>Fluxo do Mês</Text>
      <Text x={112} y={142} size={4.4} color={GREEN}>● Receita</Text>
      <Text x={138} y={142} size={4.4} color={RED}>● Despesas</Text>
      <path d='M18 212C30 180 42 164 56 168S82 180 94 208S112 190 124 186S142 188 156 186' fill='none' stroke={GREEN} />
      <path d='M18 224C30 204 40 186 52 188S70 214 84 206S102 184 114 192S136 208 156 202' fill='none' stroke={RED} />
      <Box x={168} y={131} width={92} height={height - 139} />
      <Categories x={174} y={142} />
      <Box x={266} y={131} width={58} height={height - 139} />
      <Text x={272} y={142} size={5.5} bold>Transações</Text>
      {['Salário', 'Tesouro', 'Academia', 'Aluguel', 'Freelance'].map((name, i) => (
        <g key={name}>
          <circle cx={278} cy={159 + i * 17} r='5' fill='#1f1f22' />
          <Text x={287} y={161 + i * 17} size={4.8}>{name}</Text>
        </g>
      ))}
    </g>
  );
}

export default function DashboardPreview() {
  return (
    <svg className='size-full bg-[#4b8c2b]' viewBox='0 0 528 751' preserveAspectRatio='xMinYMid slice' aria-hidden='true'>
      <Dashboard x={-156} y={-27} height={256} />

      <Box x={198} y={-14} width={400} height={239} radius={8} />
      <Text x={205} y={4} size={7} bold>Transações</Text>
      <Pill x={494} y={-3} label='Depósito' filled />
      <Table x={212} y={20} width={340} rows={14} />

      <Box x={-90} y={249} width={366} height={252} radius={8} />
      <Pill x={204} y={272} label='Depósito' filled />
      <Pill x={238} y={272} label='Retirada' />
      <Table x={-70} y={298} width={330} rows={14} />

      <Dashboard x={299} y={249} height={252} />

      <Box x={-120} y={521} width={329} height={250} radius={8} />
      <Box x={-6} y={558} width={114} height={118} />
      <Text x={32} y={576} size={7}>Plano Pro</Text>
      <Text x={22} y={594} size={13}>R$ 19</Text>
      <Text x={59} y={594} size={5} color={MUTED}>/mês</Text>
      <Text x={2} y={624} size={5}>Transações ilimitadas</Text>
      <Text x={2} y={636} size={5}>Relatórios ilimitados</Text>
      <rect x='2' y='654' width='73' height='11' rx='5.5' fill={GREEN} />
      <Text x={22} y={661.5} size={4.8}>Adquirir plano</Text>

      <Dashboard x={234} y={519} height={252} />
    </svg>
  );
}
