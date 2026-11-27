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
        fill: '#222229',
        stroke: '#E4E4E7',
        stepText: '#FFFFFF',
        titleText: '#FFFFFF',
        subtitleText: '#D4D4D8',
        arrow: '#FFFFFF',
      };
    }
    return {
      fill: tone === 'slate' ? '#17171C' : '#111115',
      stroke: '#2E2E36',
      stepText: '#A1A1AA',
      titleText: '#F4F4F5',
      subtitleText: '#A1A1AA',
      arrow: '#71717A',
    };
  }

  if (isAccent) {
    return {
      fill: '#F4F4F5',
      stroke: '#09090B',
      stepText: '#09090B',
      titleText: '#09090B',
      subtitleText: '#3F3F46',
      arrow: '#09090B',
    };
  }
  return {
    fill: tone === 'slate' ? '#FAFAFA' : '#FFFFFF',
    stroke: '#D4D4D8',
    stepText: '#52525B',
    titleText: '#09090B',
    subtitleText: '#52525B',
    arrow: '#71717A',
  };
}

export function ArchitectureFlowSvg({
  nodes,
  variant,
  theme = 'light',
  className = '',
}: ArchitectureFlowSvgProps) {
  if (nodes.length === 0) return null;

  const summaryLabel = `Diagram alur arsitektur ${nodes.length} tahap: ${nodes
    .map((node) => `${node.step} ${node.title}`)
    .join(', ')}`;

  if (variant === 'compact') {
    const rowHeight = 26;
    const rowGap = 5;
    const padding = 2;
    const width = 280;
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
                rx={6}
                fill={palette.fill}
                stroke={palette.stroke}
                strokeWidth={1}
              />
              <text
                x={11}
                y={y + 16.5}
                fill={palette.stepText}
                fontSize={9.5}
                fontWeight={700}
                fontFamily="JetBrains Mono, ui-monospace, monospace"
              >
                {node.step}
              </text>
              <text
                x={32}
                y={y + 16.5}
                fill={palette.titleText}
                fontSize={10.5}
                fontWeight={600}
                fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
              >
                {node.title}
              </text>
              <text
                x={width - 12}
                y={y + 16.5}
                textAnchor="end"
                fill={palette.arrow}
                fontSize={10}
                fontWeight={700}
                fontFamily="JetBrains Mono, ui-monospace, monospace"
              >
                {isLast ? 'OK' : '->'}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  const nodeWidth = 232;
  const nodeHeight = 96;
  const gap = 36;
  const padX = 8;
  const padY = 12;
  const totalWidth =
    padX * 2 + nodes.length * nodeWidth + Math.max(0, nodes.length - 1) * gap;
  const totalHeight = padY * 2 + nodeHeight;
  const connectorColor = theme === 'dark' ? '#71717A' : '#52525B';

  return (
    <div
      role="region"
      aria-label={summaryLabel}
      className={`w-full overflow-x-auto pb-1 ${className}`.trim()}
    >
      <svg
        data-testid="architecture-flow-svg"
        data-variant="full"
        role="img"
        aria-label={summaryLabel}
        viewBox={`0 0 ${totalWidth} ${totalHeight}`}
        className="h-auto w-full min-w-[640px]"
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
                rx={12}
                fill={palette.fill}
                stroke={palette.stroke}
                strokeWidth={1.5}
              />
              <text
                x={x + 16}
                y={y + 26}
                fill={palette.stepText}
                fontSize={11}
                fontWeight={700}
                fontFamily="JetBrains Mono, ui-monospace, monospace"
              >
                {`TAHAP ${node.step}`}
              </text>
              <text
                x={x + 16}
                y={y + 52}
                fill={palette.titleText}
                fontSize={14}
                fontWeight={700}
                fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
              >
                {node.title}
              </text>
              <text
                x={x + 16}
                y={y + 74}
                fill={palette.subtitleText}
                fontSize={11.5}
                fontWeight={500}
                fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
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
                    strokeWidth={1.5}
                  />
                  <polygon
                    points={`${lineEndX},${centerY} ${lineEndX - 8},${centerY - 5} ${lineEndX - 8},${centerY + 5}`}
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
