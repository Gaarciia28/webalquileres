import ExcelJS from "exceljs";
import type { ExportData } from "@/types/export";

const EUR_FMT = '#,##0.00 "€"';
const PCT_FMT = "0.0%";
const HEADER_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FF1F2937" },
};
const HEADER_FONT: Partial<ExcelJS.Font> = { color: { argb: "FFFFFFFF" }, bold: true };

const GREEN = "FFDCFCE7";
const YELLOW = "FFFEF9C3";
const RED = "FFFEE2E2";

function styleHeaderRow(row: ExcelJS.Row) {
  row.eachCell((cell) => {
    cell.fill = HEADER_FILL;
    cell.font = HEADER_FONT;
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
  });
}

function autoWidth(ws: ExcelJS.Worksheet) {
  ws.columns.forEach((col) => {
    let max = 10;
    col.eachCell?.({ includeEmpty: false }, (cell) => {
      const len = cell.value ? String(cell.value).length : 0;
      if (len > max) max = len;
    });
    col.width = Math.min(max + 2, 45);
  });
}

/**
 * Builds the full workbook with real Excel formulas (not pre-baked numbers)
 * so editing income/expenses/config cells in Excel recalculates everything,
 * exactly like the live app.
 */
export function generateWorkbook(data: ExportData): ExcelJS.Workbook {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Mis pisos en alquiler";
  wb.created = new Date();

  const configSheet = buildConfigSheet(wb, data);
  const resumenRows = buildResumenSheet(wb, data, configSheet);
  const viviendasInfo = buildViviendasSheet(wb, data, resumenRows, configSheet);
  buildPresupuestoSheet(wb, data, resumenRows.presupuestoAnchorRow);
  buildComparativaSheet(wb, data, viviendasInfo);

  return wb;
}

interface ConfigCells {
  sheetName: string;
  viableMaxPercentCell: string;
  adjustedMaxPercentCell: string;
  minComfortableRemainingCell: string;
  minAcceptableRemainingCell: string;
  estimatedUtilitiesCell: string;
}

function buildConfigSheet(wb: ExcelJS.Workbook, data: ExportData): ConfigCells {
  const ws = wb.addWorksheet("Configuracion");
  ws.addRow(["Parametro", "Valor", "Descripcion"]);
  styleHeaderRow(ws.getRow(1));

  ws.addRow(["% maximo viable", data.config.viableMaxPercent / 100, "Hasta este % de ingresos en vivienda = Viable"]);
  ws.addRow(["% maximo ajustado", data.config.adjustedMaxPercent / 100, "Por encima de este % = No recomendable"]);
  ws.addRow(["Remanente minimo comodo (EUR)", data.config.minComfortableRemaining, "Dinero restante minimo para considerar Viable"]);
  ws.addRow(["Remanente minimo aceptable (EUR)", data.config.minAcceptableRemaining, "Por debajo de esto = No recomendable"]);
  ws.addRow(["Gastos estimados suministros (EUR)", data.config.estimatedMonthlyUtilities, "Usado para el alquiler maximo recomendado"]);

  ws.getColumn(2).numFmt = EUR_FMT;
  ws.getCell("B2").numFmt = PCT_FMT;
  ws.getCell("B3").numFmt = PCT_FMT;
  ws.getColumn(1).width = 32;
  ws.getColumn(2).width = 16;
  ws.getColumn(3).width = 55;
  ws.views = [{ state: "frozen", ySplit: 1 }];

  return {
    sheetName: "Configuracion",
    viableMaxPercentCell: "Configuracion!$B$2",
    adjustedMaxPercentCell: "Configuracion!$B$3",
    minComfortableRemainingCell: "Configuracion!$B$4",
    minAcceptableRemainingCell: "Configuracion!$B$5",
    estimatedUtilitiesCell: "Configuracion!$B$6",
  };
}

interface ResumenRows {
  totalIncomeCell: string;
  expensesExcludingHousingCell: string;
  presupuestoAnchorRow: number;
}

function buildResumenSheet(
  wb: ExcelJS.Workbook,
  data: ExportData,
  config: ConfigCells
): ResumenRows {
  const ws = wb.addWorksheet("Resumen");
  ws.getColumn(1).width = 38;
  ws.getColumn(2).width = 18;

  ws.mergeCells("A1:B1");
  ws.getCell("A1").value = "Mis pisos en alquiler — Resumen";
  ws.getCell("A1").font = { bold: true, size: 14 };

  ws.getCell("A3").value = "Nuestra economia";
  ws.getCell("A3").font = { bold: true };

  ws.getCell("A4").value = `Ingresos ${data.household.incomePerson1Name}`;
  ws.getCell("B4").value = data.household.incomePerson1;
  ws.getCell("A5").value = `Ingresos ${data.household.incomePerson2Name}`;
  ws.getCell("B5").value = data.household.incomePerson2;
  ws.getCell("A6").value = "Ingresos totales";
  ws.getCell("B6").value = { formula: "B4+B5" };
  ws.getCell("A7").value = "Ahorro minimo deseado";
  ws.getCell("B7").value = data.household.minSavingsDesired;
  ws.getCell("A8").value = "Fondo de emergencia objetivo";
  ws.getCell("B8").value = data.household.emergencyFundGoal;

  ws.getCell("A10").value = "Presupuesto recomendado";
  ws.getCell("A10").font = { bold: true };
  ws.getCell("A11").value = "Gastos actuales (sin vivienda)";
  ws.getCell("A12").value = "Gastos estimados suministros vivienda candidata";
  ws.getCell("B12").value = { formula: config.estimatedUtilitiesCell };
  ws.getCell("A13").value = "Disponible para vivienda";
  ws.getCell("B13").value = { formula: "B6-B11-B7" };
  ws.getCell("A14").value = "Alquiler maximo recomendado";
  ws.getCell("B14").value = { formula: "B13-B12" };

  ["B4", "B5", "B6", "B7", "B8", "B11", "B12", "B13", "B14"].forEach((addr) => {
    ws.getCell(addr).numFmt = EUR_FMT;
  });
  ws.getCell("B14").font = { bold: true };
  ws.getCell("A14").font = { bold: true };

  ws.getCell("A16").value =
    "Los calculos son estimaciones basadas en los datos introducidos y sirven como herramienta orientativa para comparar viviendas. Los gastos reales pueden variar.";
  ws.getCell("A16").alignment = { wrapText: true };
  ws.mergeCells("A16:D18");
  ws.getCell("A16").font = { italic: true, size: 9, color: { argb: "FF6B7280" } };

  const presupuestoAnchorRow = 11; // Resumen!B11 formula is patched in buildPresupuestoSheet once totals row is known.

  return {
    totalIncomeCell: "Resumen!$B$6",
    expensesExcludingHousingCell: "Resumen!$B$11",
    presupuestoAnchorRow,
  };
}

interface ViviendasInfo {
  sheetName: string;
  headerRow: number;
  firstDataRow: number;
  lastDataRow: number;
  properties: { id: string; row: number }[];
}

function buildViviendasSheet(
  wb: ExcelJS.Workbook,
  data: ExportData,
  resumen: ResumenRows,
  config: ConfigCells
): ViviendasInfo {
  const ws = wb.addWorksheet("Viviendas");
  const headers = [
    "Nombre",
    "URL",
    "Fuente",
    "Precio",
    "Municipio",
    "Provincia",
    "Superficie (m2)",
    "Habitaciones",
    "Banos",
    "Electricidad",
    "Agua",
    "Gas",
    "Calefaccion",
    "Internet",
    "Comunidad",
    "Seguro hogar",
    "Otros suministros",
    "Gastos suministros",
    "Coste vivienda",
    "% ingresos",
    "Gastos actuales (sin vivienda)",
    "Gastos totales",
    "Dinero restante",
    "Ahorro potencial",
    "Primer mes",
    "Fianza",
    "Honorarios agencia",
    "Mudanza",
    "Altas suministros",
    "Muebles",
    "Otros gastos iniciales",
    "Coste inicial total",
    "Valoracion",
  ];
  ws.addRow(headers);
  styleHeaderRow(ws.getRow(1));

  const firstDataRow = 2;
  const propertyRows: { id: string; row: number }[] = [];

  data.properties.forEach((p, idx) => {
    const row = firstDataRow + idx;
    propertyRows.push({ id: p.id, row });
    ws.addRow([
      p.title ?? "Sin titulo",
      p.url,
      p.source,
      p.price ?? 0,
      p.municipality ?? "",
      p.province ?? "",
      p.surface ?? 0,
      p.bedrooms ?? 0,
      p.bathrooms ?? 0,
      p.supplies.electricity,
      p.supplies.water,
      p.supplies.gas,
      p.supplies.heating,
      p.supplies.internet,
      p.supplies.community,
      p.supplies.insurance,
      p.supplies.other,
      { formula: `SUM(J${row}:Q${row})` }, // R Gastos suministros
      { formula: `D${row}+R${row}` }, // S Coste vivienda
      { formula: `S${row}/${resumen.totalIncomeCell}` }, // T % ingresos
      { formula: resumen.expensesExcludingHousingCell }, // U
      { formula: `U${row}+S${row}` }, // V Gastos totales
      { formula: `${resumen.totalIncomeCell}-V${row}` }, // W Dinero restante
      { formula: `W${row}` }, // X Ahorro potencial
      p.initialCosts.firstMonth,
      p.initialCosts.deposit,
      p.initialCosts.agencyFees,
      p.initialCosts.moving,
      p.initialCosts.utilitiesSetup,
      p.initialCosts.furniture,
      p.initialCosts.other,
      { formula: `SUM(Y${row}:AE${row})` }, // AF Coste inicial total
      {
        formula: `IF(D${row}=0,"Faltan datos",IF(OR(W${row}<0,T${row}>${config.adjustedMaxPercentCell},W${row}<${config.minAcceptableRemainingCell}),"No recomendable",IF(AND(T${row}<=${config.viableMaxPercentCell},W${row}>=${config.minComfortableRemainingCell}),"Viable","Ajustado")))`,
      }, // AG Valoracion
    ]);
  });

  const lastDataRow = firstDataRow + data.properties.length - 1;

  ["D", "R", "S", "U", "V", "W", "X", "Y", "Z", "AA", "AB", "AC", "AD", "AE", "AF"].forEach(
    (col) => {
      ws.getColumn(colToIndex(col)).numFmt = EUR_FMT;
    }
  );
  ws.getColumn(colToIndex("T")).numFmt = PCT_FMT;

  if (lastDataRow >= firstDataRow) {
    addValoracionConditionalFormatting(ws, `AG${firstDataRow}:AG${lastDataRow}`);
  }

  ws.views = [{ state: "frozen", ySplit: 1 }];
  if (lastDataRow >= firstDataRow) {
    ws.autoFilter = { from: "A1", to: `AG${lastDataRow}` };
  }
  autoWidth(ws);

  return { sheetName: "Viviendas", headerRow: 1, firstDataRow, lastDataRow, properties: propertyRows };
}

function solidFill(argb: string): ExcelJS.Fill {
  return { type: "pattern", pattern: "solid", fgColor: { argb }, bgColor: { argb } };
}

function addValoracionConditionalFormatting(ws: ExcelJS.Worksheet, range: string) {
  ws.addConditionalFormatting({
    ref: range,
    rules: [
      {
        type: "containsText",
        operator: "containsText",
        text: "Viable",
        priority: 1,
        style: { fill: solidFill(GREEN) },
      },
      {
        type: "containsText",
        operator: "containsText",
        text: "Ajustado",
        priority: 2,
        style: { fill: solidFill(YELLOW) },
      },
      {
        type: "containsText",
        operator: "containsText",
        text: "No recomendable",
        priority: 3,
        style: { fill: solidFill(RED) },
      },
    ],
  });
}

function buildPresupuestoSheet(wb: ExcelJS.Workbook, data: ExportData, resumenGastosRow: number) {
  const ws = wb.addWorksheet("Presupuesto");
  ws.addRow(["Categoria", "Concepto", "Importe", "Recurrente"]);
  styleHeaderRow(ws.getRow(1));

  data.householdExpenses.forEach((e) => {
    ws.addRow([e.category, e.name, e.amount, e.recurring ? "Si" : "No"]);
  });

  const firstRow = 2;
  const lastRow = 1 + data.householdExpenses.length;
  const dataRange = lastRow >= firstRow ? `C${firstRow}:C${lastRow}` : "C2:C2";
  const catRange = lastRow >= firstRow ? `A${firstRow}:A${lastRow}` : "A2:A2";

  const totalsStartRow = lastRow + 2;
  const categories: [string, string][] = [
    ["VIVIENDA", "Total Vivienda"],
    ["TRANSPORTE", "Total Transporte"],
    ["ALIMENTACION", "Total Alimentacion"],
    ["SUSCRIPCIONES", "Total Suscripciones"],
    ["OTROS", "Total Otros"],
  ];
  categories.forEach(([cat, label], i) => {
    const r = totalsStartRow + i;
    ws.getCell(`A${r}`).value = label;
    ws.getCell(`A${r}`).font = { bold: true };
    ws.getCell(`C${r}`).value = { formula: `SUMIF(${catRange},"${cat}",${dataRange})` };
    ws.getCell(`C${r}`).numFmt = EUR_FMT;
  });

  const totalAllRow = totalsStartRow + categories.length + 1;
  ws.getCell(`A${totalAllRow}`).value = "Total gastos (todas las categorias)";
  ws.getCell(`A${totalAllRow}`).font = { bold: true };
  ws.getCell(`C${totalAllRow}`).value = { formula: `SUM(${dataRange})` };
  ws.getCell(`C${totalAllRow}`).numFmt = EUR_FMT;

  const totalNoViviendaRow = totalAllRow + 1;
  ws.getCell(`A${totalNoViviendaRow}`).value = "Total gastos sin vivienda";
  ws.getCell(`A${totalNoViviendaRow}`).font = { bold: true };
  ws.getCell(`C${totalNoViviendaRow}`).value = {
    formula: `C${totalAllRow}-C${totalsStartRow}`,
  };
  ws.getCell(`C${totalNoViviendaRow}`).numFmt = EUR_FMT;

  // Patch Resumen!B11 to point at the now-known "Total gastos sin vivienda" cell.
  const resumenWs = wb.getWorksheet("Resumen");
  if (resumenWs) {
    resumenWs.getCell(`B${resumenGastosRow}`).value = {
      formula: `Presupuesto!C${totalNoViviendaRow}`,
    };
    resumenWs.getCell(`B${resumenGastosRow}`).numFmt = EUR_FMT;
  }

  ws.getColumn(1).width = 20;
  ws.getColumn(2).width = 28;
  ws.getColumn(3).width = 16;
  ws.getColumn(4).width = 14;
  ws.getColumn(3).numFmt = EUR_FMT;
  ws.views = [{ state: "frozen", ySplit: 1 }];
  if (lastRow >= firstRow) {
    ws.autoFilter = { from: "A1", to: `D${lastRow}` };
  }
}

function buildComparativaSheet(wb: ExcelJS.Workbook, data: ExportData, viviendas: ViviendasInfo) {
  const ws = wb.addWorksheet("Comparativa");
  const concepts: { label: string; col: string; fmt?: string }[] = [
    { label: "Alquiler", col: "D", fmt: EUR_FMT },
    { label: "Superficie (m2)", col: "G" },
    { label: "Habitaciones", col: "H" },
    { label: "Banos", col: "I" },
    { label: "Coste vivienda", col: "S", fmt: EUR_FMT },
    { label: "% ingresos", col: "T", fmt: PCT_FMT },
    { label: "Gastos totales", col: "V", fmt: EUR_FMT },
    { label: "Dinero restante", col: "W", fmt: EUR_FMT },
    { label: "Coste inicial", col: "AF", fmt: EUR_FMT },
    { label: "Valoracion", col: "AG" },
  ];

  ws.getCell("A1").value = "Concepto";
  viviendas.properties.forEach((p, idx) => {
    ws.getCell(1, idx + 2).value = { formula: `Viviendas!A${p.row}` };
  });
  styleHeaderRow(ws.getRow(1));

  concepts.forEach((concept, rowIdx) => {
    const r = rowIdx + 2;
    ws.getCell(r, 1).value = concept.label;
    ws.getCell(r, 1).font = { bold: true };
    viviendas.properties.forEach((p, idx) => {
      const cell = ws.getCell(r, idx + 2);
      cell.value = { formula: `Viviendas!${concept.col}${p.row}` };
      if (concept.fmt) cell.numFmt = concept.fmt;
    });
  });

  const valoracionRow = concepts.length + 1;
  addValoracionConditionalFormatting(
    ws,
    `B${valoracionRow}:${indexToCol(1 + viviendas.properties.length)}${valoracionRow}`
  );

  ws.getColumn(1).width = 22;
  for (let i = 0; i < viviendas.properties.length; i++) {
    ws.getColumn(i + 2).width = 18;
  }
  ws.views = [{ state: "frozen", xSplit: 1, ySplit: 1 }];
}

function colToIndex(col: string): number {
  let idx = 0;
  for (const ch of col) {
    idx = idx * 26 + (ch.charCodeAt(0) - 64);
  }
  return idx;
}

function indexToCol(idx: number): string {
  let s = "";
  let n = idx;
  while (n > 0) {
    const rem = (n - 1) % 26;
    s = String.fromCharCode(65 + rem) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}
