import React, { useState, useRef, useEffect } from 'react';

interface ChartDataPoint {
  label: string;
  value: number;
}

interface InteractiveChartProps {
  data: ChartDataPoint[];
  color?: string; // e.g. 'emerald', 'rose', 'blue'
  yAxisLabel?: string;
  prefix?: string;
  suffix?: string;
}

export default function InteractiveChart({
  data,
  color = 'blue',
  yAxisLabel,
  prefix = '',
  suffix = '',
}: InteractiveChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 500, height: 200 });
  const [hoveredPoint, setHoveredPoint] = useState<ChartDataPoint | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [mouseX, setMouseX] = useState<number | null>(null);

  // Resize observer to make chart highly responsive
  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect) {
          // Subtract padding or make sure it fits
          setDimensions({
            width: Math.max(100, entry.contentRect.width),
            height: Math.max(80, entry.contentRect.height),
          });
        }
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  if (data.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-gray-400 font-sans text-sm">
        No historic data available
      </div>
    );
  }

  const values = data.map((d) => d.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const valRange = maxVal - minVal || 1;

  // Add 5% padding to top and bottom of Y-axis
  const yMin = minVal - valRange * 0.05;
  const yMax = maxVal + valRange * 0.05;
  const yRange = yMax - yMin;

  const paddingLeft = 60;
  const paddingRight = 16;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = dimensions.width - paddingLeft - paddingRight;
  const chartHeight = dimensions.height - paddingTop - paddingBottom;

  // Map indexes and values to SVG coordinates
  const points = data.map((item, index) => {
    const x = paddingLeft + (index / (data.length - 1)) * chartWidth;
    // SVG y=0 is top, so we invert
    const y = paddingTop + chartHeight - ((item.value - yMin) / yRange) * chartHeight;
    return { x, y, item, index };
  });

  const pathD = points.length > 0
    ? `M ${points[0].x} ${points[0].y} ` +
      points.slice(1).map((p) => `L ${p.x} ${p.y}`).join(' ')
    : '';

  const areaD = points.length > 0
    ? `${pathD} L ${points[points.length - 1].x} ${paddingTop + chartHeight} L ${points[0].x} ${paddingTop + chartHeight} Z`
    : '';

  // Get color scale configurations
  const colorMap: Record<string, { stroke: string; fill: string; dot: string; text: string }> = {
    emerald: {
      stroke: 'stroke-emerald-500 dark:stroke-emerald-400',
      fill: 'fill-emerald-500/10 dark:fill-emerald-400/5',
      dot: 'fill-emerald-500 dark:fill-emerald-400',
      text: 'text-emerald-600 dark:text-emerald-400',
    },
    rose: {
      stroke: 'stroke-rose-500 dark:stroke-rose-400',
      fill: 'fill-rose-500/10 dark:fill-rose-400/5',
      dot: 'fill-rose-500 dark:fill-rose-400',
      text: 'text-rose-600 dark:text-rose-400',
    },
    blue: {
      stroke: 'stroke-indigo-500 dark:stroke-indigo-400',
      fill: 'fill-indigo-500/10 dark:fill-indigo-400/5',
      dot: 'fill-indigo-500 dark:fill-indigo-400',
      text: 'text-indigo-600 dark:text-indigo-400',
    },
  };

  const scheme = colorMap[color] || colorMap.blue;

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement, MouseEvent>) => {
    if (!containerRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    
    // Find closest index
    if (x >= paddingLeft && x <= paddingLeft + chartWidth) {
      const percentage = (x - paddingLeft) / chartWidth;
      const index = Math.min(
        data.length - 1,
        Math.max(0, Math.round(percentage * (data.length - 1)))
      );
      setHoveredPoint(data[index]);
      setHoveredIndex(index);
      setMouseX(points[index].x);
    } else {
      setHoveredPoint(null);
      setHoveredIndex(null);
      setMouseX(null);
    }
  };

  const handleMouseLeave = () => {
    setHoveredPoint(null);
    setHoveredIndex(null);
    setMouseX(null);
  };

  // Generate 4 vertical grid intervals
  const yTicks = Array.from({ length: 4 }).map((_, i) => {
    const val = yMin + (yRange * i) / 3;
    const y = paddingTop + chartHeight - (i / 3) * chartHeight;
    return { val, y };
  });

  return (
    <div className="flex flex-col h-full w-full">
      {/* Visual Header / Tooltip showing active rate details */}
      <div className="h-10 flex items-center justify-between px-3 mb-1">
        <span className="text-xs font-medium font-sans text-gray-500 dark:text-gray-400">
          {yAxisLabel ? `${yAxisLabel}` : 'Trend Analysis'}
        </span>
        {hoveredPoint ? (
          <div className="flex items-center gap-2 text-sm font-sans">
            <span className="text-xs text-gray-400 dark:text-gray-500">{hoveredPoint.label}:</span>
            <span className={`font-semibold font-mono ${scheme.text}`}>
              {prefix}{hoveredPoint.value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}{suffix}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm font-sans">
            <span className="text-xs text-gray-400 dark:text-gray-500">Latest:</span>
            <span className="font-semibold font-mono text-gray-800 dark:text-gray-200">
              {prefix}{data[data.length - 1].value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}{suffix}
            </span>
          </div>
        )}
      </div>

      {/* SVG Canvas Area */}
      <div ref={containerRef} className="flex-1 w-full min-h-[140px] relative select-none">
        <svg
          width="100%"
          height="100%"
          className="overflow-visible"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          {/* Y Axis Grid Lines & Labels */}
          {yTicks.map((tick, i) => (
            <g key={i} className="opacity-60 dark:opacity-40">
              <line
                x1={paddingLeft}
                y1={tick.y}
                x2={paddingLeft + chartWidth}
                y2={tick.y}
                className="stroke-gray-200 dark:stroke-gray-800"
                strokeDasharray="4 4"
              />
              <text
                x={paddingLeft - 8}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-gray-400 dark:fill-gray-500 font-mono text-[9px]"
              >
                {tick.val.toLocaleString('en-IN', {
                  maximumFractionDigits: tick.val > 1000 ? 0 : 1,
                })}
              </text>
            </g>
          ))}

          {/* Area under line */}
          <path d={areaD} className={`${scheme.fill} transition-all duration-300`} />

          {/* Core Line */}
          <path
            d={pathD}
            fill="none"
            className={`${scheme.stroke} stroke-[2] transition-all duration-300`}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interactive cursor line */}
          {mouseX !== null && (
            <line
              x1={mouseX}
              y1={paddingTop}
              x2={mouseX}
              y2={paddingTop + chartHeight}
              className="stroke-gray-400 dark:stroke-gray-600 stroke-[1.5]"
              strokeDasharray="3 3"
            />
          )}

          {/* Active Highlight Circle */}
          {hoveredIndex !== null && points[hoveredIndex] && (
            <circle
              cx={points[hoveredIndex].x}
              cy={points[hoveredIndex].y}
              r="5"
              className={`${scheme.dot}`}
            />
          )}

          {/* Bottom X-Axis Labels */}
          {data.length > 1 && (
            <g>
              {/* First Label */}
              <text
                x={paddingLeft}
                y={dimensions.height - 10}
                textAnchor="start"
                className="fill-gray-400 dark:fill-gray-500 font-sans text-[10px]"
              >
                {data[0].label}
              </text>

              {/* Middle Label */}
              <text
                x={paddingLeft + chartWidth / 2}
                y={dimensions.height - 10}
                textAnchor="middle"
                className="fill-gray-400 dark:fill-gray-500 font-sans text-[10px]"
              >
                {data[Math.floor(data.length / 2)].label}
              </text>

              {/* End Label */}
              <text
                x={paddingLeft + chartWidth}
                y={dimensions.height - 10}
                textAnchor="end"
                className="fill-gray-400 dark:fill-gray-500 font-sans text-[10px]"
              >
                {data[data.length - 1].label}
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
