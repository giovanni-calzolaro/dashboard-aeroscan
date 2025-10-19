import { SalesData, AggregatedData } from "@/types/sales";

// Meta anual configurável para 2025
export const META_2025 = 8000000; // R$ 8.000.000,00

/**
 * Parser robusto para valores monetários brasileiros
 */
export function parseBRL(n: any): number {
  if (typeof n === 'number') return n;
  const s = String(n ?? '').replace(/\s/g, '').replace(/[R$\u00A0]/g, '');
  // troca separador de milhar . por nada e vírgula por ponto
  const normalized = s.replace(/\./g, '').replace(/,/g, '.');
  const v = Number(normalized);
  return Number.isFinite(v) ? v : 0;
}

/**
 * Retorna o índice do mês anterior ao mês atual (YTD)
 * Timezone: America/Sao_Paulo
 */
export function getYTDMonthIdx(): number {
  const now = new Date();
  const m = now.getMonth(); // 0..11
  return Math.max(0, m - 1);
}

/**
 * Mapeia nome do mês brasileiro para label
 */
const MONTH_NAMES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 
                     'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

export function getYTDMonthLabel(): string {
  return MONTH_NAMES[getYTDMonthIdx()];
}

/**
 * Gera todas as agregações necessárias para o dashboard
 */
export function generateAggregatedData(salesData: SalesData[]): AggregatedData {
  const ytdMonthIdx = getYTDMonthIdx();
  const data2024 = salesData.filter(d => d.ano === 2024);
  const data2025 = salesData.filter(d => d.ano === 2025);
  const data2024YTD = salesData.filter(d => d.ano === 2024 && d.mesIdx <= ytdMonthIdx);
  const data2025YTD = salesData.filter(d => d.ano === 2025 && d.mesIdx <= ytdMonthIdx);
  
  // Calcular meta2025Progress primeiro para usar no cálculo do churn
  const meta2025Progress = getMeta2025Progress(data2025YTD);
  const forecast2025 = getForecast2025(data2025);
  
  return {
    mesYtdLabel: getYTDMonthLabel(),
    ytdMonthIdx,
    faturamento2024vs2025: getFaturamento2024vs2025(data2024, data2025YTD, ytdMonthIdx),
    meta2025Progress,
    forecastProgress: getForecastProgress(forecast2025.valor),
    evolucaoRecorrente2025: getEvolucaoRecorrente2025(data2025),
    acumuladoYTD2025: getAcumuladoYTD2025(data2025YTD),
    contratosFechados2024: getContratosFechados(data2024),
    contratosFechados2025: getContratosFechados(data2025YTD),
    faturamentoPorTrimestre: getFaturamentoPorTrimestre(salesData),
    faturamentoPorTrimestreComparativo: getFaturamentoPorTrimestreComparativo(data2024, data2025),
    top6MesesFaturamento: getTop6MesesFaturamento(data2025),
    participacaoReceita2025: getParticipacaoReceita2025(data2025),
    participacaoReceita2024: getParticipacaoReceita2024(data2024),
    gapMeta2025: getGapMeta2025(data2025YTD),
    percentualRecorrente2025: getPercentualRecorrente2025(data2025YTD),
    ticketMedio2025: getTicketMedio2025(data2025YTD),
    forecast2025,
    evolucaoAcumulada2025: getEvolucaoAcumulada2025(data2025YTD),
    mrr2025: getMRR2025(data2025, ytdMonthIdx),
    totalNovosContratos2025: getTotalNovosContratos2025(data2025YTD),
    ticketMedioNovosContratos2025: getTicketMedioNovosContratos2025(data2025YTD),
    ticketMedioSoftware2025: getTicketMedioSoftware2025(data2025YTD),
    ticketMedioCompleto2025: getTicketMedioCompleto2025(data2025YTD),
    projetosCompleto2025: getProjetosCompleto2025(data2025),
    licencaSoftware2025: getLicencaSoftware2025(data2025),
    contratosPerdidos2025: getContratosPerdidos2025(data2025),
    valorPerdido2025: getValorPerdido2025(data2025),
    valorPerdidoNoAno2025: getValorPerdidoNoAno2025(data2025),
    percentualChurnFaturamento2025: getPercentualChurnFaturamento2025(data2025),
    percentualChurnMeta2025: getPercentualChurnMeta2025(data2025),
    percentualChurn2025: getPercentualChurn2025(data2025),
    evolucaoMRR2025: getEvolucaoMRR2025(data2025),
    crescimentoMRRJaneiroDezembro: getCrescimentoMRRJaneiroDezembro(data2025),
    crescimentoYTD2025vs2024: getCrescimentoYTD2025vs2024(data2024YTD, data2025YTD),
  };
}

function getFaturamento2024vs2025(data2024: SalesData[], data2025YTD: SalesData[], ytdMonthIdx: number) {
  const data2024YTD = data2024.filter(d => d.mesIdx <= ytdMonthIdx);
  const total2024 = data2024.reduce((sum, d) => sum + parseBRL(d.faturamento), 0);
  const total2025YTD = data2025YTD.reduce((sum, d) => sum + parseBRL(d.faturamento), 0);
  
  return [
    { ano: 2024, total: total2024, label: 'Faturamento Total 2024' },
    { ano: 2025, total: total2025YTD, label: `Faturamento Total 2025 (YTD)` },
  ];
}

function getMeta2025Progress(data2025YTD: SalesData[]) {
  const realizado = data2025YTD.reduce((sum, d) => sum + parseBRL(d.faturamento), 0);
  const falta = META_2025 - realizado;
  const percentual = (realizado / META_2025) * 100;
  const percentualFalta = Math.max(0, 100 - percentual);
  
  return {
    meta: META_2025,
    realizado,
    percentual: Math.round(percentual * 10) / 10,
    falta: Math.max(0, falta),
    percentualFalta: Math.round(percentualFalta * 10) / 10,
  };
}

function getEvolucaoRecorrente2025(data2025: SalesData[]) {
  // Ordenar por ordem cronológica
  const dadosOrdenados = data2025.sort((a, b) => a.mesIdx - b.mesIdx);
  
  return dadosOrdenados.map((d, index) => {
    const crescimento = index > 0 && dadosOrdenados[index - 1].contratoRecorrente > 0
      ? ((d.contratoRecorrente - dadosOrdenados[index - 1].contratoRecorrente) / dadosOrdenados[index - 1].contratoRecorrente) * 100
      : 0;
    
    return {
      mes: d.mes,
      mesIdx: d.mesIdx,
      valor: d.contratoRecorrente,
      crescimento: Math.round(crescimento * 100) / 100,
    };
  });
}

function getAcumuladoYTD2025(data2025: SalesData[]) {
  const orcado = data2025.reduce((sum, d) => sum + d.orcamento, 0);
  const faturado = data2025.reduce((sum, d) => sum + d.faturamento, 0);
  
  return { orcado, faturado };
}

function getFaturamentoPorTrimestre(salesData: SalesData[]) {
  const trimestres: Record<string, number> = {};
  
  salesData.forEach(d => {
    const trimestre = Math.floor(d.mesIdx / 3) + 1;
    const key = `Q${trimestre} ${d.ano}`;
    
    if (!trimestres[key]) trimestres[key] = 0;
    trimestres[key] += d.faturamento;
  });
  
  return Object.entries(trimestres)
    .map(([key, valor]) => {
      const [quarter, year] = key.split(' ');
      return {
        trimestre: quarter,
        ano: parseInt(year),
        valor,
      };
    })
    .sort((a, b) => {
      if (a.ano !== b.ano) return a.ano - b.ano;
      return a.trimestre.localeCompare(b.trimestre);
    });
}

function getContratosFechados(data: SalesData[]) {
  return data.reduce((sum, d) => sum + (d.contratosFechados || 0), 0);
}

function getTop6MesesFaturamento(data2025: SalesData[]) {
  return data2025
    .sort((a, b) => b.faturamento - a.faturamento)
    .slice(0, 6)
    .map(d => ({
      label: d.label,
      valor: d.faturamento,
    }));
}

function getFaturamentoPorTrimestreComparativo(data2024: SalesData[], data2025: SalesData[]) {
  const trimestres2024: Record<string, number> = {};
  const trimestres2025: Record<string, number> = {};
  
  // Processar 2024
  data2024.forEach(d => {
    const trimestre = Math.floor(d.mesIdx / 3) + 1;
    const key = `Q${trimestre}`;
    if (!trimestres2024[key]) trimestres2024[key] = 0;
    trimestres2024[key] += d.faturamento;
  });
  
  // Processar 2025
  data2025.forEach(d => {
    const trimestre = Math.floor(d.mesIdx / 3) + 1;
    const key = `Q${trimestre}`;
    if (!trimestres2025[key]) trimestres2025[key] = 0;
    trimestres2025[key] += d.faturamento;
  });
  
  // Criar dados comparativos
  const trimestresComparativos = [];
  for (let i = 1; i <= 4; i++) {
    const key = `Q${i}`;
    trimestresComparativos.push({
      trimestre: key,
      '2024': trimestres2024[key] || 0,
      '2025': trimestres2025[key] || 0,
    });
  }
  
  return trimestresComparativos;
}

function getParticipacaoReceita2025(data2025: SalesData[]) {
  // Recorrente: E2:E12 (mesIdx 0-10)
  const totalRecorrente = data2025
    .filter(d => d.mesIdx <= 10)
    .reduce((sum, d) => sum + parseBRL(d.contratoRecorrente), 0);
  
  // Setup + Serviços: K2:K13 (coluna combinada "RECEITA SERVIÇOS E SETUP")
  // Como a coluna K vem como receitaServicos quando detectada
  const totalSetupServicos = data2025.reduce((sum, d) => {
    const servicos = parseBRL(d.receitaServicos);
    const setup = parseBRL(d.receitaSetup);
    // Se setup é 0 e serviços > 0, significa que veio da coluna combinada
    return sum + servicos + setup;
  }, 0);
  
  const total = totalRecorrente + totalSetupServicos;
  
  return [
    {
      tipo: 'Recorrente',
      valor: totalRecorrente,
      percentual: total > 0 ? Math.round((totalRecorrente / total) * 100 * 100) / 100 : 0,
    },
    {
      tipo: 'Setup + Serviços',
      valor: totalSetupServicos,
      percentual: total > 0 ? Math.round((totalSetupServicos / total) * 100 * 100) / 100 : 0,
    },
  ];
}

function getParticipacaoReceita2024(data2024: SalesData[]) {
  const totalRecorrente = data2024.reduce((sum, d) => sum + d.contratoRecorrente, 0);
  const totalSetup = data2024.reduce((sum, d) => sum + d.receitaSetup, 0);
  const totalServicos = data2024.reduce((sum, d) => sum + d.receitaServicos, 0);
  const total = totalRecorrente + totalSetup + totalServicos;
  
  return [
    {
      tipo: 'Recorrente',
      valor: totalRecorrente,
      percentual: Math.round((totalRecorrente / total) * 100 * 100) / 100,
    },
    {
      tipo: 'Setup',
      valor: totalSetup,
      percentual: Math.round((totalSetup / total) * 100 * 100) / 100,
    },
    {
      tipo: 'Serviços',
      valor: totalServicos,
      percentual: Math.round((totalServicos / total) * 100 * 100) / 100,
    },
  ];
}

function getGapMeta2025(data2025: SalesData[]) {
  const realizado = data2025.reduce((sum, d) => sum + d.faturamento, 0);
  const falta = META_2025 - realizado;
  const percentualAtingido = (realizado / META_2025) * 100;
  
  return {
    falta: Math.max(0, falta),
    percentualAtingido: Math.round(percentualAtingido * 100) / 100,
  };
}

function getPercentualRecorrente2025(data2025: SalesData[]) {
  const totalRecorrente = data2025.reduce((sum, d) => sum + d.contratoRecorrente, 0);
  const totalFaturamento = data2025.reduce((sum, d) => sum + d.faturamento, 0);
  
  return totalFaturamento > 0 
    ? Math.round((totalRecorrente / totalFaturamento) * 100 * 100) / 100 
    : 0;
}

function getTicketMedio2025(data2025: SalesData[]) {
  const totalFaturamento = data2025.reduce((sum, d) => sum + d.faturamento, 0);
  const totalContratos = data2025.reduce((sum, d) => sum + d.contratosFechados, 0);
  
  return totalContratos > 0 
    ? Math.round((totalFaturamento / totalContratos) * 100) / 100
    : 0;
}

function getForecast2025(data2025: SalesData[]) {
  // Forecast = soma completa de FATURAMENTO 2025 JAN-DEZ
  const total2025Full = data2025.reduce((sum, d) => sum + parseBRL(d.faturamento), 0);
  const percentualMeta = (total2025Full / META_2025) * 100;
  
  return {
    valor: Math.round(total2025Full * 100) / 100,
    percentualMeta: Math.round(percentualMeta * 10) / 10,
  };
}

function getEvolucaoAcumulada2025(data2025: SalesData[]) {
  // Ordenar por mês
  const dadosOrdenados = [...data2025].sort((a, b) => a.mesIdx - b.mesIdx);
  
  let faturamentoAcumulado = 0;
  const metaMensal = META_2025 / 12;
  
  return dadosOrdenados.map((d, index) => {
    faturamentoAcumulado += d.faturamento;
    const metaAcumulada = metaMensal * (index + 1);
    
    return {
      mes: d.mes,
      faturamentoAcumulado: Math.round(faturamentoAcumulado * 100) / 100,
      metaAcumulada: Math.round(metaAcumulada * 100) / 100,
    };
  });
}

function getMRR2025(data2025: SalesData[], ytdMonthIdx: number) {
  // Pegar MRR do mês YTD (mês anterior ao atual)
  const rowMRR = data2025.find(d => d.mesIdx === ytdMonthIdx);
  return parseBRL(rowMRR?.mediaContratosRecorrentes ?? 0);
}

function getTotalNovosContratos2025(data2025: SalesData[]) {
  return data2025.reduce((sum, d) => sum + parseBRL(d.totalNovosContratos), 0);
}

function getTicketMedioNovosContratos2025(data2025: SalesData[]) {
  const valores = data2025
    .filter(d => parseBRL(d.mediaNovosContratos) > 0)
    .map(d => parseBRL(d.mediaNovosContratos));
  
  return valores.length > 0 
    ? valores.reduce((sum, v) => sum + v, 0) / valores.length
    : 0;
}

function getTicketMedioSoftware2025(data2025: SalesData[]) {
  const valores = data2025
    .filter(d => (d.modelo === "SOFTWARE" || d.modelo === "LICENÇA") && parseBRL(d.mediaNovosContratos) > 0)
    .map(d => parseBRL(d.mediaNovosContratos));
  
  return valores.length > 0 
    ? valores.reduce((sum, v) => sum + v, 0) / valores.length
    : 0;
}

function getTicketMedioCompleto2025(data2025: SalesData[]) {
  const valores = data2025
    .filter(d => d.modelo === "COMPLETO" && parseBRL(d.mediaNovosContratos) > 0)
    .map(d => parseBRL(d.mediaNovosContratos));
  
  return valores.length > 0 
    ? valores.reduce((sum, v) => sum + v, 0) / valores.length
    : 0;
}

function getContratosPerdidos2025(data2025: SalesData[]) {
  return data2025.reduce((sum, d) => sum + parseBRL(d.contratosPerdidos), 0);
}

function getValorPerdido2025(data2025: SalesData[]) {
  return data2025.reduce((sum, d) => sum + parseBRL(d.valorPerdido), 0);
}

function getValorPerdidoNoAno2025(data2025: SalesData[]) {
  // Procurar pela primeira linha que tenha o campo totalPerdido2025 preenchido
  const linhaComTotal = data2025.find(d => (d.totalPerdido2025 || 0) > 0);
  if (linhaComTotal) {
    return linhaComTotal.totalPerdido2025 || 0;
  }
  // Fallback: somar todos os valores perdidos
  return data2025.reduce((sum, d) => sum + parseBRL(d.valorPerdido), 0);
}

function getPercentualChurnFaturamento2025(data2025: SalesData[]) {
  const valorPerdidoNoAno = getValorPerdidoNoAno2025(data2025);
  // Usar a soma de E2:E12 (receita recorrente mesIdx 0-10)
  const totalRecorrente = data2025
    .filter(d => d.mesIdx <= 10) // E2:E12 = Janeiro a Novembro (mesIdx 0-10)
    .reduce((sum, d) => sum + parseBRL(d.contratoRecorrente), 0);
  return totalRecorrente > 0 ? Math.round((valorPerdidoNoAno / totalRecorrente) * 1000) / 10 : 0;
}

function getPercentualChurnMeta2025(data2025: SalesData[]) {
  const valorPerdidoNoAno = getValorPerdidoNoAno2025(data2025);
  return Math.round((valorPerdidoNoAno / META_2025) * 1000) / 10;
}

function getPercentualChurn2025(data2025: SalesData[]) {
  const valorPerdido = getValorPerdido2025(data2025);
  return (valorPerdido / META_2025) * 100;
}

function getEvolucaoMRR2025(data2025: SalesData[]) {
  // Agrupar por mês para pegar apenas um registro por mês
  const mesesUnicos = new Map<number, SalesData>();
  data2025.forEach(d => {
    if (!mesesUnicos.has(d.mesIdx) || parseBRL(d.mediaContratosRecorrentes) > 0) {
      mesesUnicos.set(d.mesIdx, d);
    }
  });
  
  const dadosOrdenados = Array.from(mesesUnicos.values())
    .sort((a, b) => a.mesIdx - b.mesIdx);
  
  return dadosOrdenados.map((d, index) => {
    const mrrAtual = parseBRL(d.mediaContratosRecorrentes);
    const mrrAnterior = index > 0 ? parseBRL(dadosOrdenados[index - 1].mediaContratosRecorrentes) : 0;
    const variacao = mrrAnterior > 0
      ? ((mrrAtual - mrrAnterior) / mrrAnterior) * 100
      : 0;
    
    return {
      mes: d.mes,
      mesIdx: d.mesIdx,
      mrr: mrrAtual,
      variacao: Math.round(variacao * 100) / 100,
    };
  });
}

function getCrescimentoMRRJaneiroDezembro(data2025: SalesData[]) {
  // Agrupar por mês
  const mesesUnicos = new Map<number, SalesData>();
  data2025.forEach(d => {
    if (!mesesUnicos.has(d.mesIdx) || parseBRL(d.mediaContratosRecorrentes) > 0) {
      mesesUnicos.set(d.mesIdx, d);
    }
  });
  
  const dadosOrdenados = Array.from(mesesUnicos.values())
    .sort((a, b) => a.mesIdx - b.mesIdx);
  
  // Encontrar Janeiro (mesIdx = 0) e Dezembro (mesIdx = 11)
  const janeiro = dadosOrdenados.find(d => d.mesIdx === 0);
  const dezembro = dadosOrdenados.find(d => d.mesIdx === 11);
  
  const mrrJan = parseBRL(janeiro?.mediaContratosRecorrentes ?? 0);
  const mrrDez = parseBRL(dezembro?.mediaContratosRecorrentes ?? 0);
  
  if (!janeiro || !dezembro || mrrJan === 0) {
    return 0;
  }
  
  const crescimento = ((mrrDez - mrrJan) / mrrJan) * 100;
  return Math.round(crescimento * 100) / 100;
}

function getCrescimentoYTD2025vs2024(data2024YTD: SalesData[], data2025YTD: SalesData[]) {
  const ytd2024 = data2024YTD.reduce((sum, d) => sum + parseBRL(d.faturamento), 0);
  const ytd2025 = data2025YTD.reduce((sum, d) => sum + parseBRL(d.faturamento), 0);
  
  if (ytd2024 === 0) return 0;
  
  const crescimento = ((ytd2025 - ytd2024) / ytd2024) * 100;
  return Math.round(crescimento); // Sem casas decimais
}

function getForecastProgress(forecastValor: number) {
  const percentual = (forecastValor / META_2025) * 100;
  const falta = META_2025 - forecastValor;
  const percentualFalta = Math.max(0, 100 - percentual);
  
  return {
    forecast: forecastValor,
    percentual: Math.round(percentual * 10) / 10,
    falta: Math.max(0, falta),
    percentualFalta: Math.round(percentualFalta * 10) / 10,
  };
}

function getProjetosCompleto2025(data2025: SalesData[]) {
  // Contar todas as linhas de 2025 que têm modelo COMPLETO
  return data2025.filter(d => d.modelo && d.modelo.toUpperCase().includes('COMPLETO')).length;
}

function getLicencaSoftware2025(data2025: SalesData[]) {
  // Contar todas as linhas de 2025 que têm modelo LICENÇA
  return data2025.filter(d => d.modelo && d.modelo.toUpperCase().includes('LICENÇA')).length;
}

/**
 * Formata valores monetários para exibição
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

/**
 * Formata percentuais para exibição
 */
export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}