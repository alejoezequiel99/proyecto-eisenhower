import {
  CONTEXTS,
  DAYS_OF_WEEK,
  Q3_MODES,
  QUADRANTS,
  TASK_STATUSES,
  formatMonthLabel,
  getCurrentMonthKey,
  normalizeTask,
} from '../data/eisenhowerConfig';

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Exporta un sector y mes específico a un archivo Excel (.xls SpreadsheetML XML)
 * con reglas reales de Validación de Datos (listas desplegables en Excel) y límite de 15 filas.
 */
export function exportQuadrantToExcel({ quadrantId, tasks, monthKey }) {
  const q = QUADRANTS[quadrantId];
  const sheetName = (q?.shortTitle || quadrantId).replace(/[\\/?*[\]:]/g, '').slice(0, 28);
  const contextList = CONTEXTS.map((c) => c.label).join(',');
  const statusList = TASK_STATUSES.join(',');
  const dayList = DAYS_OF_WEEK.join(',');
  const q3List = Q3_MODES.join(',');

  const rowsXml = Array.from({ length: 15 }, (_, idx) => {
    const t = tasks[idx];
    const ctxLabel = t ? CONTEXTS.find((c) => c.id === t.context)?.label || 'Personal' : '';
    const rowNum = idx + 1;

    const cells = [
      `<Cell ss:StyleID="CellCenter"><Data ss:Type="Number">${rowNum}</Data></Cell>`,
      `<Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(t?.title || '')}</Data></Cell>`,
      `<Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(ctxLabel)}</Data></Cell>`,
      `<Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(t ? t.status : '')}</Data></Cell>`,
      `<Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(t?.weekDay || '')}</Data></Cell>`,
      `<Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(t?.dueDate || '')}</Data></Cell>`,
      `<Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(
        quadrantId === 'q3' ? t?.q3Mode || '' : t?.description || ''
      )}</Data></Cell>`,
    ];
    return `<Row ss:Height="22">${cells.join('')}</Row>`;
  }).join('\n      ');

  const extraColHeader = quadrantId === 'q3' ? 'Modo / Responsable' : 'Notas / Detalle';

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="Title">
      <Font ss:Bold="1" ss:Size="13" ss:Color="#141311"/>
      <Interior ss:Color="#FDCC6F" ss:Pattern="Solid"/>
    </Style>
    <Style ss:ID="Header">
      <Font ss:Bold="1" ss:Size="10" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#519AAB" ss:Pattern="Solid"/>
      <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#141311"/>
      </Borders>
    </Style>
    <Style ss:ID="CellText">
      <Alignment ss:Vertical="Center" ss:WrapText="1"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
      </Borders>
    </Style>
    <Style ss:ID="CellCenter">
      <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
      </Borders>
    </Style>
  </Styles>
  <Worksheet ss:Name="${escapeXml(sheetName)}">
    <Table ss:ExpandedColumnCount="7" ss:ExpandedRowCount="17">
      <Column ss:Width="32"/>
      <Column ss:Width="220"/>
      <Column ss:Width="95"/>
      <Column ss:Width="95"/>
      <Column ss:Width="95"/>
      <Column ss:Width="95"/>
      <Column ss:Width="180"/>
      <Row ss:Height="26">
        <Cell ss:MergeAcross="6" ss:StyleID="Title"><Data ss:Type="String">${escapeXml(
          `Matriz de Eisenhower · ${q?.title || quadrantId} · ${formatMonthLabel(monthKey)} (Máx. 15 tareas)`
        )}</Data></Cell>
      </Row>
      <Row ss:Height="24">
        <Cell ss:StyleID="Header"><Data ss:Type="String">#</Data></Cell>
        <Cell ss:StyleID="Header"><Data ss:Type="String">Tarea (Obligatoria)</Data></Cell>
        <Cell ss:StyleID="Header"><Data ss:Type="String">Contexto</Data></Cell>
        <Cell ss:StyleID="Header"><Data ss:Type="String">Estado</Data></Cell>
        <Cell ss:StyleID="Header"><Data ss:Type="String">Día</Data></Cell>
        <Cell ss:StyleID="Header"><Data ss:Type="String">Vencimiento</Data></Cell>
        <Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(extraColHeader)}</Data></Cell>
      </Row>
      ${rowsXml}
    </Table>
    <DataValidation xmlns="urn:schemas-microsoft-com:office:excel">
      <Range>R3C2:R17C2</Range>
      <Type>TextLength</Type>
      <Qualifier>Between</Qualifier>
      <Value>1</Value>
      <Value>120</Value>
      <ErrorTitle>Título requerido</ErrorTitle>
      <ErrorMessage>Escribe entre 1 y 120 caracteres.</ErrorMessage>
    </DataValidation>
    <DataValidation xmlns="urn:schemas-microsoft-com:office:excel">
      <Range>R3C3:R17C3</Range>
      <Type>List</Type>
      <Value>"${escapeXml(contextList)}"</Value>
      <ErrorTitle>Contexto inválido</ErrorTitle>
      <ErrorMessage>Elige Laboral, Estudiantil, Personal u Ocio.</ErrorMessage>
    </DataValidation>
    <DataValidation xmlns="urn:schemas-microsoft-com:office:excel">
      <Range>R3C4:R17C4</Range>
      <Type>List</Type>
      <Value>"${escapeXml(statusList)}"</Value>
      <ErrorTitle>Estado inválido</ErrorTitle>
      <ErrorMessage>Elige Pendiente, En progreso o Completada.</ErrorMessage>
    </DataValidation>
    <DataValidation xmlns="urn:schemas-microsoft-com:office:excel">
      <Range>R3C5:R17C5</Range>
      <Type>List</Type>
      <Value>"${escapeXml(dayList)}"</Value>
      <ErrorTitle>Día inválido</ErrorTitle>
      <ErrorMessage>Elige un día de Lunes a Domingo.</ErrorMessage>
    </DataValidation>
    ${
      quadrantId === 'q3'
        ? `<DataValidation xmlns="urn:schemas-microsoft-com:office:excel">
      <Range>R3C7:R17C7</Range>
      <Type>List</Type>
      <Value>"${escapeXml(q3List)}"</Value>
      <ErrorTitle>Modo inválido</ErrorTitle>
      <ErrorMessage>Elige un modo de la lista.</ErrorMessage>
    </DataValidation>`
        : ''
    }
  </Worksheet>
</Workbook>`;

  const blob = new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `eisenhower-${quadrantId}-${monthKey}.xls`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Descarga respaldo completo en JSON (tareas + bóveda de descanso).
 */
export function exportBackupJson({ tasks, vaultItems }) {
  const payload = {
    app: 'eisenhower-matrix',
    version: 2,
    exportedAt: new Date().toISOString(),
    tasks,
    vaultItems,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const today = new Date().toISOString().slice(0, 10);
  const a = document.createElement('a');
  a.href = url;
  a.download = `eisenhower-respaldo-${today}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Valida y normaliza un archivo JSON importado.
 */
export function parseAndValidateBackupJson(rawText) {
  const data = JSON.parse(rawText);
  if (!data || typeof data !== 'object') {
    throw new Error('El archivo JSON no tiene un formato válido.');
  }

  const rawTasks = Array.isArray(data) ? data : Array.isArray(data.tasks) ? data.tasks : null;
  if (!rawTasks) {
    throw new Error('No se encontró la lista de tareas en el respaldo.');
  }

  const tasks = rawTasks
    .filter((t) => t && typeof t === 'object' && String(t.title || '').trim())
    .map((t) =>
      normalizeTask({
        ...t,
        id: t.id || crypto.randomUUID(),
        monthKey: t.monthKey || getCurrentMonthKey(),
      })
    );

  const vaultItems = Array.isArray(data.vaultItems)
    ? data.vaultItems
        .filter((v) => v && typeof v === 'object' && String(v.title || '').trim())
        .map((v) => ({
          id: v.id || crypto.randomUUID(),
          title: String(v.title).trim(),
          description: String(v.description || '').trim(),
          context: v.context || 'ocio',
          savedAt: v.savedAt || new Date().toISOString(),
        }))
    : [];

  return { tasks, vaultItems };
}
