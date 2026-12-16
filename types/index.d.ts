export interface ChartOptions {
  tipo: string;
  valores?: number[] | string;
  labels?: string[] | string;
  titulo?: string;
  subtitulo?: string;
  tema?: 'dark' | 'light' | 'auto' | 'transparent' | string;
  paleta?: string;
  width?: number;
  height?: number;
  largura?: number;
  altura?: number;
  moeda?: string;
  unidade?: string;
  formato?: 'svg' | 'json' | 'datauri' | 'html';
  demo?: boolean | string;
  [chave: string]: unknown;
}

export interface CatalogoItem {
  tipo: string;
  nome: string;
  desc: string;
}

export const PALETAS: Record<string, string[]>;
export const TEMAS: Record<string, Record<string, string>>;
export const CATALOGO_GRAFICOS: CatalogoItem[];

export function escapeXml(unsafe: unknown): string;
export function getContrastTextColor(hexBg: string, darkColor?: string, lightColor?: string): string;
export function getTextHaloStyle(textColor: string, widthPx?: string): string;
export function resolvePaleta(input: unknown): string[];
export function formatarNumero(val: number, opcoes?: Record<string, unknown>): string;
export function parseArrayParam(val: unknown, defaultVal?: unknown[]): unknown[];
export function parseNumberArray(val: unknown, defaultVal?: number[]): number[];
export function parseMultiSeries(raw: unknown): unknown;
export function calculateStats(numbers: number[]): Record<string, number>;
export function fnv1a(str: string): string;
export function unidadeLabelDe(params?: ChartOptions): string;
export function fmtValor(params: ChartOptions, v: number, compacto?: boolean): string;
export function truncar(txt: unknown, max: number): string;
export function legendaSeriesSvg(seriesList: unknown[], t: unknown, width: number, paddingRight?: number, y0?: number): string;
export function renderGraficoVazio(params?: ChartOptions, motivo?: string): string;
export function notaNegativosSvg(params: ChartOptions, t: unknown, width: number, height: number, pares: unknown[]): string;
export function normalizeGranularOptions(params?: ChartOptions, url?: URL | null): Record<string, unknown>;
export function handleRequest(request: Request, env?: Record<string, unknown>, ctx?: Record<string, unknown>): Promise<Response>;

export class GraficosProEngine {
  static renderAreaLineChart(options: ChartOptions): string;
  static renderBadge(options: ChartOptions): string;
  static renderBarChart(options: ChartOptions): string;
  static renderBarHorizontal(options: ChartOptions): string;
  static renderBoxPlotChart(options: ChartOptions): string;
  static renderBulletChart(options: ChartOptions): string;
  static renderCalendarHeatmap(options: ChartOptions): string;
  static renderCandlestickChart(options: ChartOptions): string;
  static renderComboChart(options: ChartOptions): string;
  static renderDashboard(options: ChartOptions): string;
  static renderDonutPie(options: ChartOptions): string;
  static renderDumbbellChart(options: ChartOptions): string;
  static renderErrorCard(options: ChartOptions): string;
  static renderFunnelChart(options: ChartOptions): string;
  static renderGanttChart(options: ChartOptions): string;
  static renderGaugeChart(options: ChartOptions): string;
  static renderHeatmapMatrix(options: ChartOptions): string;
  static renderKpiCard(options: ChartOptions): string;
  static renderLollipopChart(options: ChartOptions): string;
  static renderMapaBrasil(options: ChartOptions): string;
  static renderParetoChart(options: ChartOptions): string;
  static renderProgressBar(options: ChartOptions): string;
  static renderPyramidChart(options: ChartOptions): string;
  static renderRadarChart(options: ChartOptions): string;
  static renderRadialBarChart(options: ChartOptions): string;
  static renderRiskMatrix(options: ChartOptions): string;
  static renderSankeyChart(options: ChartOptions): string;
  static renderScatterChart(options: ChartOptions): string;
  static renderSparklinePure(options: ChartOptions): string;
  static renderStepLineChart(options: ChartOptions): string;
  static renderSunburstChart(options: ChartOptions): string;
  static renderTickerChart(options: ChartOptions): string;
  static renderTornadoChart(options: ChartOptions): string;
  static renderTreemapChart(options: ChartOptions): string;
  static renderVennDiagram(options: ChartOptions): string;
  static renderWaffleChart(options: ChartOptions): string;
  static renderWaterfallChart(options: ChartOptions): string;
}

declare const graficosPro: {
  fetch: typeof handleRequest;
  onRequest: typeof handleRequest;
  handleRequest: typeof handleRequest;
};

export default graficosPro;
