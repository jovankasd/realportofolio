import type { ArchitectureNode } from '../schemas/content';

export interface ArchitectureFlowSvgProps {
  nodes: ArchitectureNode[];
  variant: 'compact' | 'full';
  theme?: 'dark' | 'light';
  className?: string;
}

interface NodePalette {
  fill: string;
  stroke: string;
  stepText: string;
  titleText: string;
  subtitleText: string;
  arrow: string;
}

function getNodePalette(tone: ArchitectureNode['tone'], theme: 'dark' | 'light'): NodePalette {
  const isAccent = tone === 'accent';
  if (theme === 'dark') {
    if (isAccent) {
      return {
        fill: '#1D2233',
        stroke: '#7C93FF',
        stepText: '#7C93FF',
        titleText: '#F3F3F1',
        subtitleText: '#C8CCD4',
        arrow: '#7C93FF',
      };
    }
    return {
      fill: tone === 'slate' ? '#1C1E22' : '#141517',
      stroke: '#2D3037',
      stepText: '#A1A5AE',
      titleText: '#F3F3F1',
      subtitleText: '#A1A5AE',
      arrow: '#A1A5AE',
    };
  }

  if (isAccent) {
    return {
      fill: '#111214',
      stroke: '#111214',
      stepText: '#7C93FF',
      titleText: '#F3F3F1',
      subtitleText: '#C8CCD4',
      arrow: '#7C93FF',
    };
  }
  return {
    fill: tone === 'slate' ? '#F1F1EF' : '#FFFFFF',
    stroke: '#D4D4CE',
    stepText: '#565961',
    titleText: '#111214',
    subtitleText: '#3F4147',
    arrow: '#565961',
  };
}

export function ArchitectureFlowSvg({
  nodes,
  variant,
  theme = 'light',
  className = '',
}: ArchitectureFlowSvgProps) {
  if (nodes.length === 0) return null;

  const summaryLabel = `System architecture flow (${nodes.length} steps): ${nodes
    .map((node) => `${node.step} ${node.title}`)
    .join(', ')}`;

  if (variant === 'compact') {
    const rowHeight = 28;
    const rowGap = 6;
    const padding = 2;
    const width = 288;
    const height = padding * 2 + nodes.length * rowHeight + Math.max(0, nodes.length - 1) * rowGap;

    return (
      <svg
        data-testid="architecture-flow-svg"
        data-variant="compact"
        role="img"
        aria-label={summaryLabel}
        viewBox={`0 0 ${width} ${height}`}
        className={`h-auto w-full ${className}`.trim()}
      >
        <title>{summaryLabel}</title>
        {nodes.map((node, index) => {
          const y = padding + index * (rowHeight + rowGap);
          const palette = getNodePalette(node.tone, theme);
          const isLast = index === nodes.length - 1;

          return (
            <g key={`${node.step}-${node.title}`}>
              <rect
                x={2}
                y={y}
                width={width - 4}
                height={rowHeight}
                rx={3}
                fill={palette.fill}
                stroke={palette.stroke}
                strokeWidth={1}
              />
              <text
                x={12}
                y={y + 17.5}
                fill={palette.stepText}
                fontSize={9.5}
                fontWeight={500}
                fontFamily="IBM Plex Mono, ui-monospace, monospace"
              >
                {node.step}
              </text>
              <text
                x={34}
                y={y + 17.5}
                fill={palette.titleText}
                fontSize={10.5}
                fontWeight={500}
                fontFamily="Switzer, system-ui, sans-serif"
              >
                {node.title}
              </text>
              <text
                x={width - 12}
                y={y + 17.5}
                textAnchor="end"
                fill={palette.arrow}
                fontSize={9.5}
                fontWeight={500}
                fontFamily="IBM Plex Mono, ui-monospace, monospace"
              >
                {isLast ? 'END' : '->'}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  const nodeWidth = 236;
  const nodeHeight = 98;
  const gap = 36;
  const padX = 8;
  const padY = 12;
  const totalWidth =
    padX * 2 + nodes.length * nodeWidth + Math.max(0, nodes.length - 1) * gap;
  const totalHeight = padY * 2 + nodeHeight;
  const connectorColor = theme === 'dark' ? '#76787E' : '#565961';

  return (
    <div role="region" aria-label={summaryLabel} className={`w-full ${className}`.trim()}>
      {/* Mobile-first vertical stack: eliminates awkward horizontal inner scrollbars on narrow viewports */}
      <ol aria-hidden="true" className="space-y-3 md:hidden">
        {nodes.map((node, index) => {
          const isAccent = node.tone === 'accent';
          const cardClass =
            theme === 'dark'
              ? isAccent
                ? 'border-[#7C93FF] bg-[#1D2233] text-[#F3F3F1]'
                : 'border-[#2D3037] bg-[#141517] text-[#F3F3F1]'
              : isAccent
                ? 'border-[#111214] bg-[#111214] text-[#F3F3F1]'
                : 'border-[#D4D4CE] bg-white text-[#111214]';
          const stepClass = isAccent
            ? 'text-[#7C93FF]'
            : theme === 'dark'
              ? 'text-[#A1A5AE]'
              : 'text-[#565961]';
          const subClass =
            theme === 'dark' || isAccent ? 'text-[#C8CCD4]' : 'text-[#3F4147]';

          return (
            <li key={`${node.step}-${node.title}`} className="flex flex-col items-stretch">
              <div className={`rounded-[4px] border px-4 py-3.5 ${cardClass}`}>
                <p className={`font-mono text-[10.5px] font-medium ${stepClass}`}>
                  STEP {node.step}
                </p>
                <p className="mt-1 font-display text-[15px] font-medium">{node.title}</p>
                <p className={`mt-0.5 text-[12.5px] ${subClass}`}>{node.subtitle}</p>
              </div>
              {index < nodes.length - 1 ? (
                <span
                  className={`mx-auto my-1 font-mono text-[11px] ${
                    theme === 'dark' ? 'text-[#76787E]' : 'text-[#565961]'
                  }`}
                >
                  |
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>

      <svg
        data-testid="architecture-flow-svg"
        data-variant="full"
        role="img"
        aria-label={summaryLabel}
        viewBox={`0 0 ${totalWidth} ${totalHeight}`}
        className="hidden h-auto w-full md:block"
      >
        <title>{summaryLabel}</title>
        {nodes.map((node, index) => {
          const x = padX + index * (nodeWidth + gap);
          const y = padY;
          const palette = getNodePalette(node.tone, theme);
          const centerY = y + nodeHeight / 2;
          const lineStartX = x + nodeWidth + 4;
          const lineEndX = x + nodeWidth + gap - 6;

          return (
            <g key={`${node.step}-${node.title}`} data-testid="architecture-node">
              <rect
                x={x}
                y={y}
                width={nodeWidth}
                height={nodeHeight}
                rx={4}
                fill={palette.fill}
                stroke={palette.stroke}
                strokeWidth={1.25}
              />
              <text
                x={x + 16}
                y={y + 26}
                fill={palette.stepText}
                fontSize={10.5}
                fontWeight={500}
                fontFamily="IBM Plex Mono, ui-monospace, monospace"
              >
                {`STEP ${node.step}`}
              </text>
              <text
                x={x + 16}
                y={y + 52}
                fill={palette.titleText}
                fontSize={14}
                fontWeight={600}
                fontFamily="Switzer, system-ui, sans-serif"
              >
                {node.title}
              </text>
              <text
                x={x + 16}
                y={y + 74}
                fill={palette.subtitleText}
                fontSize={11.5}
                fontWeight={400}
                fontFamily="Switzer, system-ui, sans-serif"
              >
                {node.subtitle}
              </text>
              {index < nodes.length - 1 ? (
                <g aria-hidden="true">
                  <line
                    x1={lineStartX}
                    y1={centerY}
                    x2={lineEndX - 4}
                    y2={centerY}
                    stroke={connectorColor}
                    strokeWidth={1.25}
                  />
                  <polygon
                    points={`${lineEndX},${centerY} ${lineEndX - 8},${centerY - 4.5} ${lineEndX - 8},${centerY + 4.5}`}
                    fill={connectorColor}
                  />
                </g>
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
