import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileUpload } from '@/components/FileUpload';
import { SalesChart } from '@/components/SalesChart';
import { MetricCard } from '@/components/MetricCard';
import { SalesData } from '@/types/sales';
import { generateAggregatedData, formatCurrency, formatPercentage, META_2025 } from '@/lib/aggregates';
import { 
  BarChart3, 
  TrendingUp, 
  Target, 
  Calendar, 
  DollarSign, 
  PieChart,
  Users,
  Zap,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Info
} from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Componente para navegação da receita recorrente
function RecorrenteNavigationSection({ evolucaoRecorrente2025 }: { evolucaoRecorrente2025: any[] }) {
  const [currentIndex, setCurrentIndex] = useState(Math.max(0, evolucaoRecorrente2025.length - 3));
  
  if (evolucaoRecorrente2025.length === 0) return null;
  
  const visibleItems = evolucaoRecorrente2025.slice(currentIndex, currentIndex + 3);
  
  const handlePrevious = () => {
    setCurrentIndex(Math.max(0, currentIndex - 3));
  };
  
  const handleNext = () => {
    setCurrentIndex(Math.min(evolucaoRecorrente2025.length - 3, currentIndex + 3));
  };
  
  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <Button
          variant="outline"
          size="sm"
          onClick={handlePrevious}
          disabled={currentIndex === 0}
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 mx-4">
          {visibleItems.map((item) => (
            <MetricCard
              key={item.mes}
              title={`Recorrente ${item.mes}`}
              value={item.valor}
              variant={item.crescimento > 0 ? 'success' : item.crescimento < 0 ? 'warning' : 'default'}
              icon={<Zap className="w-5 h-5" />}
              subtitle={`${item.crescimento > 0 ? '+' : ''}${item.crescimento}% vs mês anterior`}
            />
          ))}
        </div>
        
        <Button
          variant="outline"
          size="sm"
          onClick={handleNext}
          disabled={currentIndex >= evolucaoRecorrente2025.length - 3}
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
      
      <SalesChart
        title="Evolução da Receita Recorrente 2025"
        data={evolucaoRecorrente2025.map(item => ({
          label: item.mes,
          'Receita Recorrente': item.valor,
          'Crescimento %': item.crescimento
        }))}
        type="line"
        dataKeys={['Receita Recorrente']}
        colors={['hsl(142 76% 36%)']}
        height={350}
      />
    </>
  );
}

// Componente para navegação do MRR
function MRRNavigationSection({ evolucaoMRR2025 }: { evolucaoMRR2025: any[] }) {
  const [currentIndex, setCurrentIndex] = useState(Math.max(0, evolucaoMRR2025.length - 3));
  
  if (evolucaoMRR2025.length === 0) return null;
  
  const visibleItems = evolucaoMRR2025.slice(currentIndex, currentIndex + 3);
  
  const handlePrevious = () => {
    setCurrentIndex(Math.max(0, currentIndex - 3));
  };
  
  const handleNext = () => {
    setCurrentIndex(Math.min(evolucaoMRR2025.length - 3, currentIndex + 3));
  };
  
  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <Button
          variant="outline"
          size="sm"
          onClick={handlePrevious}
          disabled={currentIndex === 0}
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 mx-4">
          {visibleItems.map((item) => (
            <MetricCard
              key={item.mes}
              title={`MRR ${item.mes}`}
              value={item.mrr}
              variant={item.variacao > 0 ? 'success' : item.variacao < 0 ? 'warning' : 'default'}
              icon={<DollarSign className="w-5 h-5" />}
              subtitle={`${item.variacao > 0 ? '+' : ''}${item.variacao}% vs mês anterior`}
            />
          ))}
        </div>
        
        <Button
          variant="outline"
          size="sm"
          onClick={handleNext}
          disabled={currentIndex >= evolucaoMRR2025.length - 3}
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
      
      {/* Card fixo de comparação Janeiro x Dezembro */}
      <Card className="bg-gradient-card shadow-card border-l-4 border-l-info bg-info/5 mb-6">
        <CardContent className="p-6">
          <div className="text-center space-y-3">
            <h3 className="text-lg font-semibold">Previsão da Evolução Anual do MRR</h3>
            <div className="text-sm text-muted-foreground">Janeiro × Dezembro</div>
            {evolucaoMRR2025.length > 1 && (
              <>
                <div className="text-3xl font-bold text-success">
                  {formatPercentage(
                    evolucaoMRR2025[0].mrr > 0 
                      ? ((evolucaoMRR2025[evolucaoMRR2025.length - 1].mrr - evolucaoMRR2025[0].mrr) / evolucaoMRR2025[0].mrr) * 100
                      : 0
                  )}
                </div>
                <div className="text-sm text-muted-foreground">
                  De {formatCurrency(evolucaoMRR2025[0].mrr)} para {formatCurrency(evolucaoMRR2025[evolucaoMRR2025.length - 1].mrr)}
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </>
  );
}

export function Dashboard() {
  const [salesData, setSalesData] = useState<SalesData[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const aggregatedData = useMemo(() => {
    if (salesData.length === 0) return null;
    return generateAggregatedData(salesData);
  }, [salesData]);

  const handleDataLoaded = (data: SalesData[]) => {
    setSalesData(data);
    setLastUpdated(new Date());
  };

  const clearData = () => {
    setSalesData([]);
    setLastUpdated(null);
  };

  // Prepare chart data
  const chartData = useMemo(() => {
    if (!aggregatedData) return {};

    // Evolução mensal 2025 - ordenada cronologicamente
    const evolucaoMensal2025 = salesData
      .filter(d => d.ano === 2025)
      .sort((a, b) => a.mesIdx - b.mesIdx)
      .map(d => ({
        label: d.mes,
        Previsto: d.orcamento,
        Faturamento: d.faturamento
      }));

    // Comparativo 2024 vs 2025 mensal
    const meses2024 = salesData.filter(d => d.ano === 2024);
    const meses2025 = salesData.filter(d => d.ano === 2025);
    const comparativoMensal = [];
    
    // Calcular percentual de crescimento YTD vs YTD
    const ultimoMesComDado2025 = Math.max(
      ...meses2025.filter(d => d.faturamento > 0).map(d => d.mesIdx)
    );
    
    const totalYTD2024 = meses2024
      .filter(d => d.mesIdx <= ultimoMesComDado2025)
      .reduce((sum, d) => sum + d.faturamento, 0);
    
    const totalYTD2025 = meses2025
      .filter(d => d.mesIdx <= ultimoMesComDado2025)
      .reduce((sum, d) => sum + d.faturamento, 0);
    
    const crescimentoGeral = totalYTD2024 > 0 
      ? Math.round(((totalYTD2025 - totalYTD2024) / totalYTD2024) * 100)
      : 0;
    
    for (let mes = 0; mes < 12; mes++) {
      const mesNome = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'][mes];
      const dados2024 = meses2024.find(d => d.mesIdx === mes)?.faturamento || 0;
      const dados2025 = meses2025.find(d => d.mesIdx === mes)?.faturamento || 0;
      
      comparativoMensal.push({
        label: mesNome,
        '2024': dados2024,
        '2025': dados2025
      });
    }

    // Top 6 meses formatado para gráfico
    const top6Meses = aggregatedData.top6MesesFaturamento.map(item => ({
      label: item.label,
      Faturamento: item.valor
    }));

    // Faturamento por trimestre (dados originais ainda necessários)
    const faturamentoTrimestre = aggregatedData.faturamentoPorTrimestre.map(item => ({
      label: `${item.trimestre} ${item.ano}`,
      Faturamento: item.valor
    }));

    // Faturamento por trimestre comparativo
    const faturamentoTrimestreComparativo = aggregatedData?.faturamentoPorTrimestreComparativo.map(item => ({
      label: item.trimestre,
      '2024': item['2024'],
      '2025': item['2025']
    }));

    // Participação por tipo de receita (para pie chart)
    const participacaoReceita = aggregatedData.participacaoReceita2025.map(item => ({
      name: item.tipo,
      value: item.valor,
      label: `${item.tipo} (${item.percentual}%)`
    }));

    return {
      evolucaoMensal2025,
      comparativoMensal,
      crescimentoGeral,
      top6Meses,
      faturamentoTrimestre,
      faturamentoTrimestreComparativo,
      participacaoReceita
    };
  }, [salesData, aggregatedData]);

  if (salesData.length === 0) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-4">
              Dashboard Comercial Aeroscan
            </h1>
            <p className="text-lg text-muted-foreground">
              Carregue seus dados de vendas para visualizar análises detalhadas
            </p>
          </div>
          
          <FileUpload onDataLoaded={handleDataLoaded} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-gradient-card shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                Dashboard Comercial Aeroscan
              </h1>
              <p className="text-muted-foreground mt-1">
                Análise completa dos resultados de vendas
              </p>
              
              {/* Resumo Executivo */}
              <div className="mt-4 p-4 bg-muted/50 rounded-lg border">
              <p className="text-sm leading-relaxed">
                <span className="font-semibold">Resumo Executivo:</span> A receita de 2025 cresceu{' '}
                <span className={`font-bold ${(aggregatedData?.crescimentoYTD2025vs2024 || 0) >= 0 ? 'text-success' : 'text-destructive'}`}>
                  {(aggregatedData?.crescimentoYTD2025vs2024 || 0) >= 0 ? '+' : ''}{aggregatedData?.crescimentoYTD2025vs2024}%
                </span>{' '}
                em relação ao mesmo período de 2024 (YTD até {aggregatedData?.mesYtdLabel || ''}), com{' '}
                <span className="font-bold text-primary">
                  {aggregatedData?.contratosFechados2025}
                </span>{' '}
                contratos fechados até o momento.
              </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 ml-6">
              {lastUpdated && (
                <Badge variant="secondary" className="flex items-center space-x-1">
                  <RefreshCw className="w-3 h-3" />
                  <span>Atualizado: {lastUpdated.toLocaleTimeString('pt-BR')}</span>
                </Badge>
              )}
              <Button onClick={clearData} variant="outline" size="sm">
                Carregar Novos Dados
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          
          {/* KPIs Principais */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <MetricCard
              title="Meta 2025"
              value={aggregatedData?.meta2025Progress.realizado || 0}
              target={META_2025}
              variant="info"
              showProgress
              showTrend={false}
              subtitle={`Progresso até ${aggregatedData?.mesYtdLabel || ''}`}
              icon={<Target className="w-5 h-5" />}
            />
            
            {/* Card Progresso da Meta com Barra Bicolor */}
            <Card className="bg-gradient-card shadow-card hover:shadow-elevated transition-all duration-300 border-l-4 border-l-warning bg-warning/5">
              <CardContent className="p-6">
                <div className="space-y-3">
                  {/* Header */}
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5" />
                    <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                      Progresso até {aggregatedData?.mesYtdLabel || ''}
                    </h3>
                  </div>

                  {/* Informações de Progresso */}
                  <div className="space-y-1">
                    <div className="text-2xl font-bold text-card-foreground">
                      {formatPercentage(aggregatedData?.meta2025Progress.percentual || 0)} atingido até {aggregatedData?.mesYtdLabel || ''}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Falta {formatPercentage(aggregatedData?.meta2025Progress.percentualFalta || 0)} • {formatCurrency(aggregatedData?.meta2025Progress.falta || 0)}
                    </div>
                  </div>

                  {/* Barra de Progresso Bicolor */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Atingido</span>
                      <span>Faltante</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                      <div className="flex h-full">
                        <div 
                          className="bg-success transition-all duration-500"
                          style={{ width: `${aggregatedData?.meta2025Progress.percentual || 0}%` }}
                        />
                        <div 
                          className="bg-destructive transition-all duration-500"
                          style={{ width: `${aggregatedData?.meta2025Progress.percentualFalta || 0}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-success">
                        {formatPercentage(aggregatedData?.meta2025Progress.percentual || 0)}
                      </span>
                      <span className="text-destructive">
                        {formatPercentage(aggregatedData?.meta2025Progress.percentualFalta || 0)}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Card Previsão de Progresso até Dezembro */}
            <Card className="bg-gradient-card shadow-card hover:shadow-elevated transition-all duration-300 border-l-4 border-l-primary">
              <CardContent className="p-6">
                <div className="space-y-3">
                  {/* Header */}
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5" />
                    <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                      Previsão de Progresso até Dezembro
                    </h3>
                  </div>

                  {/* Informações de Progresso */}
                  <div className="space-y-1">
                    <div className="text-2xl font-bold text-card-foreground">
                      {formatPercentage(aggregatedData?.forecastProgress.percentual || 0)} atingido até Dezembro
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Falta {formatPercentage(aggregatedData?.forecastProgress.percentualFalta || 0)} • {formatCurrency(aggregatedData?.forecastProgress.falta || 0)}
                    </div>
                  </div>

                  {/* Barra de Progresso Bicolor */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Atingido</span>
                      <span>Faltante</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                      <div className="flex h-full">
                        <div 
                          className="bg-success transition-all duration-500"
                          style={{ width: `${aggregatedData?.forecastProgress.percentual || 0}%` }}
                        />
                        <div 
                          className="bg-destructive transition-all duration-500"
                          style={{ width: `${aggregatedData?.forecastProgress.percentualFalta || 0}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-success">
                        {formatPercentage(aggregatedData?.forecastProgress.percentual || 0)}
                      </span>
                      <span className="text-destructive">
                        {formatPercentage(aggregatedData?.forecastProgress.percentualFalta || 0)}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Novos Cards Executivos */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Card MRR 2025 */}
            <Card className="bg-gradient-card shadow-card hover:shadow-elevated transition-all duration-300 border-l-4 border-l-info bg-info/5">
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <DollarSign className="w-5 h-5" />
                    <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                      MRR 2025
                    </h3>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="text-2xl font-bold text-card-foreground">
                      {formatCurrency(aggregatedData?.mrr2025 || 0)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Média mensal de receita recorrente em 2025
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Card Projeção 2025 */}
            <Card className="bg-gradient-card shadow-card hover:shadow-elevated transition-all duration-300 border-l-4 border-l-primary">
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                      Projeção 2025 (Forecast)
                    </h3>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="text-2xl font-bold text-card-foreground">
                      {formatCurrency(aggregatedData?.forecast2025.valor || 0)}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {formatPercentage(aggregatedData?.forecast2025.percentualMeta || 0)} da meta anual
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Card Churns 2025 */}
            <Card className="bg-gradient-card shadow-card hover:shadow-elevated transition-all duration-300 border-l-4 border-l-destructive bg-destructive/5">
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5 text-destructive rotate-180" />
                    <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                      Churns 2025
                    </h3>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-muted-foreground">Contratos perdidos:</span>
                      <span className="text-lg font-bold text-destructive">
                        {aggregatedData?.contratosPerdidos2025 || 0}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-muted-foreground">Valor perdido mensal:</span>
                      <span className="text-lg font-bold text-destructive">
                        {formatCurrency(aggregatedData?.valorPerdido2025 || 0)}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-muted-foreground">Perdido em 2025:</span>
                      <span className="text-lg font-bold text-destructive">
                        {formatCurrency(aggregatedData?.valorPerdidoNoAno2025 || 0)}
                      </span>
                    </div>
                    <div className="pt-3 mt-3 border-t">
                      <div className="text-center space-y-2">
                        <div className="text-xs text-muted-foreground font-medium">
                          Representa em perda:
                        </div>
                        <div className="text-lg font-bold text-destructive">
                          {formatPercentage(aggregatedData?.percentualChurnFaturamento2025 || 0)} do faturamento recorrente  •  {formatPercentage(aggregatedData?.percentualChurnMeta2025 || 0)} da meta anual
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Card Novos Contratos */}
          <Card className="bg-gradient-card shadow-card hover:shadow-elevated transition-all duration-300 border-l-4 border-l-success bg-success/5">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Users className="w-5 h-5 text-success" />
                  <h3 className="font-semibold text-lg">Novos Contratos</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center space-y-1">
                    <div className="text-sm text-muted-foreground">Total de Contratos</div>
                    <div className="text-3xl font-bold text-success">
                      {aggregatedData?.contratosFechados2025 || 0}
                    </div>
                  </div>
                  
                  <div className="text-center space-y-1">
                    <div className="text-sm text-muted-foreground">Valor Total (Novos Contratos)</div>
                    <div className="text-2xl font-bold text-card-foreground">
                      {formatCurrency(aggregatedData?.totalNovosContratos2025 || 0)}
                    </div>
                  </div>
                  
                  <div className="text-center space-y-1">
                    <div className="text-sm text-muted-foreground">Ticket Médio (Novos Contratos)</div>
                    <div className="text-2xl font-bold text-card-foreground">
                      {formatCurrency(aggregatedData?.ticketMedioNovosContratos2025 || 0)}
                    </div>
                  </div>
                </div>
                
                {/* Breakdown por modelo */}
                <div className="pt-4 border-t">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="text-center space-y-1">
                      <div className="text-sm text-muted-foreground">Projeto Completo</div>
                      <div className="text-2xl font-bold text-card-foreground">
                        {aggregatedData?.projetosCompleto2025 || 0}
                      </div>
                    </div>
                    
                    <div className="text-center space-y-1">
                      <div className="text-sm text-muted-foreground">Licença de Software</div>
                      <div className="text-2xl font-bold text-card-foreground">
                        {aggregatedData?.licencaSoftware2025 || 0}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Comparativo Anual */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <MetricCard
              title="Faturamento Total 2024"
              value={aggregatedData?.faturamento2024vs2025.find(d => d.ano === 2024)?.total || 0}
              size="lg"
              variant="default"
              icon={<BarChart3 className="w-6 h-6" />}
            />
            
            <Card className="bg-gradient-card shadow-card hover:shadow-elevated transition-all duration-300 border-l-4 border-l-success bg-success/5">
              <CardContent className="p-8">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-6 h-6" />
                      <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                        Faturamento Total 2025 (YTD)
                      </h3>
                    </div>
                    {aggregatedData?.crescimentoYTD2025vs2024 && (
                      <Badge variant={aggregatedData.crescimentoYTD2025vs2024 >= 0 ? "secondary" : "destructive"} className={`flex items-center space-x-1 ${aggregatedData.crescimentoYTD2025vs2024 >= 0 ? 'bg-success text-success-foreground' : ''}`}>
                        <TrendingUp className="w-4 h-4" />
                        <span className="font-medium">
                          {aggregatedData.crescimentoYTD2025vs2024 >= 0 ? '+' : ''}{aggregatedData.crescimentoYTD2025vs2024}%
                        </span>
                      </Badge>
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="text-3xl font-bold text-card-foreground">
                      {formatCurrency(aggregatedData?.faturamento2024vs2025.find(d => d.ano === 2025)?.total || 0)}
                    </div>
                    <p className="text-xs text-muted-foreground">Crescimento YTD 2025 vs 2024</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Abas com Gráficos */}
          <Tabs defaultValue="evolucao" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
              <TabsTrigger value="evolucao">Evolução 2025</TabsTrigger>
              <TabsTrigger value="comparativo">2024 vs 2025</TabsTrigger>
              <TabsTrigger value="recorrente">Receita Recorrente</TabsTrigger>
              <TabsTrigger value="analises">Análises</TabsTrigger>
            </TabsList>

            <TabsContent value="evolucao" className="space-y-6">
              <SalesChart
                title="Evolução Acumulada da Meta 2025"
                data={aggregatedData?.evolucaoAcumulada2025.map(item => ({
                  label: item.mes,
                  'Faturamento Acumulado': item.faturamentoAcumulado,
                  'Meta Acumulada': item.metaAcumulada,
                })) || []}
                type="line"
                dataKeys={['Faturamento Acumulado', 'Meta Acumulada']}
                colors={['hsl(142 76% 36%)', 'hsl(217 91% 60%)']}
                height={350}
              />
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <SalesChart
                  title="Evolução Mensal 2025"
                  data={chartData.evolucaoMensal2025 || []}
                  type="line"
                  dataKeys={['Previsto', 'Faturamento']}
                  colors={['hsl(217 91% 60%)', 'hsl(142 76% 36%)']}
                  height={350}
                />
                
                <SalesChart
                  title="Previsto vs Faturado 2025"
                  data={chartData.evolucaoMensal2025 || []}
                  type="bar"
                  dataKeys={['Previsto', 'Faturamento']}
                  colors={['hsl(199 89% 48%)', 'hsl(142 76% 36%)']}
                  height={350}
                />
              </div>
            </TabsContent>

            <TabsContent value="comparativo" className="space-y-6">
              <div className="mb-4">
                <div className="bg-gradient-card border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Crescimento YTD 2025 vs 2024</span>
                    <Badge variant={chartData.crescimentoGeral >= 0 ? "default" : "destructive"} className="text-sm font-bold">
                      {chartData.crescimentoGeral >= 0 ? '+' : ''}{chartData.crescimentoGeral}%
                    </Badge>
                  </div>
                </div>
              </div>
              <SalesChart
                title="Comparativo Mensal: 2024 vs 2025"
                data={chartData.comparativoMensal || []}
                type="bar"
                dataKeys={['2024', '2025']}
                colors={['hsl(199 89% 48%)', 'hsl(142 76% 36%)']}
                height={400}
              />
            </TabsContent>

            <TabsContent value="recorrente" className="space-y-6">
              <RecorrenteNavigationSection evolucaoRecorrente2025={aggregatedData?.evolucaoRecorrente2025 || []} />
              
              <div className="mt-8 pt-6 border-t">
                <h3 className="text-xl font-semibold mb-4">Evolução do MRR (Monthly Recurring Revenue)</h3>
                <MRRNavigationSection evolucaoMRR2025={aggregatedData?.evolucaoMRR2025 || []} />
              </div>
            </TabsContent>

            <TabsContent value="analises" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <SalesChart
                  title="Top 6 Meses por Faturamento 2025"
                  data={chartData.top6Meses || []}
                  type="bar"
                  dataKeys={['Faturamento']}
                  colors={['hsl(38 92% 50%)']}
                  height={350}
                />
                
                <SalesChart
                  title="Participação por Tipo de Receita 2025"
                  data={chartData.participacaoReceita || []}
                  type="pie"
                  dataKeys={['value']}
                  colors={['hsl(142 76% 36%)', 'hsl(199 89% 48%)', 'hsl(38 92% 50%)']}
                  height={350}
                  showLegend
                  hideLabelsOnPie
                />
              </div>
              
                <SalesChart
                  title="Faturamento por Trimestre: 2024 vs 2025"
                  data={chartData.faturamentoTrimestreComparativo || []}
                  type="bar"
                  dataKeys={['2024', '2025']}
                  colors={['hsl(199 89% 48%)', 'hsl(142 76% 36%)']}
                  height={300}
                />
            </TabsContent>
          </Tabs>

          {/* Resumo Estatístico */}
          <Card className="bg-gradient-card shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <PieChart className="w-5 h-5" />
                <span>Resumo Estatístico: 2024 vs 2025</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* 2025 */}
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-center">2025 (YTD)</h3>
                  <div className="grid grid-cols-1 gap-4">
                    {aggregatedData?.participacaoReceita2025.map((item2025) => {
                      const item2024 = aggregatedData.participacaoReceita2024.find(i => i.tipo === item2025.tipo);
                      const crescimento = item2024 && item2024.valor > 0
                        ? ((item2025.valor - item2024.valor) / item2024.valor * 100) 
                        : 0;
                      
                      return (
                        <div key={item2025.tipo} className="text-center space-y-2">
                          <h4 className="font-medium text-sm text-muted-foreground uppercase">
                            {item2025.tipo}
                          </h4>
                          <div className="text-xl font-bold">{formatCurrency(item2025.valor)}</div>
                           <div className="flex items-center justify-center">
                            <Badge variant={crescimento >= 0 ? "default" : "destructive"} className="text-xs">
                              {crescimento >= 0 ? '+' : ''}{Math.round(crescimento * 100) / 100}%
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                {/* 2024 */}
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-center">2024 (Total)</h3>
                  <div className="grid grid-cols-1 gap-4">
                    {aggregatedData?.participacaoReceita2024.map((item2024) => (
                      <div key={item2024.tipo} className="text-center space-y-2">
                        <h4 className="font-medium text-sm text-muted-foreground uppercase">
                          {item2024.tipo}
                        </h4>
                        <div className="text-xl font-bold">{formatCurrency(item2024.valor)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}