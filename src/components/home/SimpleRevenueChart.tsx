import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, Dimensions, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Path, Circle, G, Line } from 'react-native-svg';
import colors from '../../theme/colors';

interface SimpleRevenueChartProps {
  xAxis: string[];
  yAxis: number[];
  loading?: boolean;
}

const SimpleRevenueChart: React.FC<SimpleRevenueChartProps> = ({ 
  xAxis, 
  yAxis, 
  loading = false 
}) => {
  const { t } = useTranslation();
  const screenWidth = Dimensions.get('window').width;
  const chartWidth = screenWidth - 40;
  const chartHeight = 180;
  const padding = 16;
  const graphWidth = chartWidth - padding * 2;
  const graphHeight = chartHeight - padding * 2;
  const lineColor = '#B2D534';

  const chartData = useMemo(() => {
    if (!xAxis?.length || !yAxis?.length) {
      return { points: [], maxValue: 0, minValue: 0 };
    }

    const maxValue = Math.max(...yAxis, 1); // Ensure at least 1 to avoid division by zero
    const minValue = Math.min(...yAxis, 0);
    const valueRange = maxValue - minValue || 1; // Avoid division by zero

    const points = yAxis.map((value, index) => {
      const x = (index / (yAxis.length - 1 || 1)) * graphWidth;
      const y = graphHeight - ((value - minValue) / valueRange) * graphHeight;
      return { x, y, value };
    });

    return { points, maxValue, minValue };
  }, [xAxis, yAxis, graphWidth, graphHeight]);

  // Selected point state (default to last non-zero or last point)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (chartData.points.length === 0) {
      setSelectedIndex(null);
      return;
    }
    let lastNonZero = yAxis.length - 1;
    for (let i = yAxis.length - 1; i >= 0; i--) {
      if (yAxis[i] > 0) {
        lastNonZero = i;
        break;
      }
    }
    setSelectedIndex(lastNonZero);
  }, [yAxis, chartData.points.length]);

  const pathData = useMemo(() => {
    if (chartData.points.length === 0) return '';

    let path = `M ${chartData.points[0].x} ${chartData.points[0].y}`;
    
    for (let i = 1; i < chartData.points.length; i++) {
      const prevPoint = chartData.points[i - 1];
      const currPoint = chartData.points[i];
      
      // Create smooth curve using cubic bezier
      const controlPointX = (prevPoint.x + currPoint.x) / 2;
      path += ` C ${controlPointX} ${prevPoint.y}, ${controlPointX} ${currPoint.y}, ${currPoint.x} ${currPoint.y}`;
    }
    
    return path;
  }, [chartData.points]);

  // Show limited labels based on data length
  const getDisplayLabels = () => {
    if (!xAxis?.length) return [];
    
    if (xAxis.length <= 7) {
      return xAxis.map((label, index) => ({ label, index }));
    }
    
    // Show every nth label to avoid crowding
    const step = Math.ceil(xAxis.length / 6);
    return xAxis
      .map((label, index) => ({ label, index }))
      .filter((_, i) => i % step === 0 || i === xAxis.length - 1);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={[styles.chartContainer, { width: chartWidth, height: chartHeight }]}>
          <Text style={styles.loadingText}>{t('home.loading')}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.chartContainer, { width: chartWidth, height: chartHeight }]}>
        {chartData.points.length > 0 ? (
          <>
            <Svg width={graphWidth} height={graphHeight} style={styles.svg}>
              {/* Line path */}
              <Path
                d={pathData}
                stroke={lineColor}
                strokeWidth={2}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Marker lines and highlight for selected point */}
              {selectedIndex !== null && chartData.points[selectedIndex] && (
                <G>
                  {/* Vertical marker */}
                  <Line
                    x1={chartData.points[selectedIndex].x}
                    y1={0}
                    x2={chartData.points[selectedIndex].x}
                    y2={graphHeight}
                    stroke={lineColor}
                    strokeWidth={2}
                  />
                  {/* Dotted horizontal guide to the right */}
                  <Path
                    d={`M ${chartData.points[selectedIndex].x} ${chartData.points[selectedIndex].y} L ${graphWidth} ${chartData.points[selectedIndex].y}`}
                    stroke={lineColor}
                    strokeWidth={2}
                    strokeDasharray="4 6"
                    opacity={0.6}
                  />
                </G>
              )}

              {/* Points - visible small dot plus larger invisible touch target */}
              {chartData.points.map((point, index) => (
                <G key={index}>
                  <Circle
                    cx={point.x}
                    cy={point.y}
                    r={selectedIndex === index ? 4 : 3}
                    fill={lineColor}
                  />
                  {/* Invisible hit area for better touch */}
                  <Circle
                    cx={point.x}
                    cy={point.y}
                    r={12}
                    fill="transparent"
                    onPress={() => setSelectedIndex(index)}
                  />
                </G>
              ))}
            </Svg>

            {/* X-axis labels */}
            <View style={styles.labelsContainer}>
              {getDisplayLabels().map(({ label, index }) => {
                const position = (index / (xAxis.length - 1 || 1)) * graphWidth;
                return (
                  <Text
                    key={index}
                    style={[
                      styles.label,
                      { 
                        position: 'absolute', 
                        left: position - 15,
                      }
                    ]}
                  >
                    {label}
                  </Text>
                );
              })}
            </View>

            {/* Tooltip bubble */}
            {selectedIndex !== null && chartData.points[selectedIndex] && (
              <View
                style={[
                  styles.tooltip,
                  {
                    left: padding + Math.min(
                      Math.max(chartData.points[selectedIndex].x - 40, 0),
                      graphWidth - 80
                    ),
                    top: padding + Math.max(chartData.points[selectedIndex].y - 34, 0),
                  },
                ]}
              >
                <Text style={styles.tooltipText}>{`₹${(yAxis[selectedIndex] || 0).toLocaleString('en-IN')}`}</Text>
              </View>
            )}
          </>
        ) : (
          <Text style={styles.noDataText}>{t('home.noDataAvailable')}</Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
    paddingHorizontal: 20,
  },
  chartContainer: {
    padding: 16,
    position: 'relative',
  },
  svg: {
    marginBottom: 8,
  },
  labelsContainer: {
    flexDirection: 'row',
    position: 'relative',
    height: 20,
    marginTop: 4,
  },
  label: {
    fontSize: 10,
    color: 'white',
    fontWeight: '500',
    textAlign: 'center',
    width: 30,
  },
  loadingText: {
    color: 'white',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 70,
  },
  noDataText: {
    color: 'white',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 70,
    opacity: 0.7,
  },
  tooltip: {
    position: 'absolute',
    backgroundColor: 'white',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  tooltipText: {
    color: colors.gray[900],
    fontSize: 12,
    fontWeight: '600',
  },
});

export default SimpleRevenueChart;
