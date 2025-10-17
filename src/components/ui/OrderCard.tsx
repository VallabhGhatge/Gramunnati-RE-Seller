import React from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import Typography from './Typography';
import theme from '../../theme';

interface OrderCardProps {
  image?: string | null;
  status: { label: string; color: string };
  title: string;
  subtitle?: string;
  onPress?: () => void;
  style?: any;
}

const OrderCard: React.FC<OrderCardProps> = ({ image, status, title, subtitle, onPress, style }) => {
  return (
    <TouchableOpacity style={[styles.container, style]} activeOpacity={0.85} onPress={onPress}>
      <View style={styles.imageContainer}>
        {image ? (
          <Image source={{ uri: image }} style={styles.image} />
        ) : (
          <View style={styles.placeholder} />
        )}
      </View>

      <View style={styles.infoContainer}>
        <View style={[styles.statusRow, { backgroundColor: `${status.color}10` }]}> 
          <View style={[styles.statusDot, { backgroundColor: status.color }]} />
          <Typography variant="textSm" style={[styles.statusText, { color: status.color }]}>
            {status.label}
          </Typography>
        </View>

        <Typography variant="textSm" style={styles.title}>{title}</Typography>
        {subtitle ? (
          <Typography variant="textXs" style={styles.subtitle}>{subtitle}</Typography>
        ) : null}

        <Typography variant="textSm" style={styles.link}>View Details →</Typography>
      </View>
    </TouchableOpacity>
  );
};

export default OrderCard;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: theme.colors.gray[50],
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    alignItems: 'flex-start',
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: theme.colors.gray[200]
  },
  imageContainer: {
    marginRight: 20,
  },
  image: {
    width: 80,
    height: 100,
    borderRadius: 8,
    backgroundColor: theme.colors.gray[100],
  },
  placeholder: {
    width: 80,
    height: 100,
    borderRadius: 8,
    backgroundColor: theme.colors.gray[200],
  },
  infoContainer: {
    flex: 1,
    gap: 4,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 26,
    alignSelf: 'flex-start',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontWeight: '400',
  },
  title: {
    color: theme.colors.gray[900],
    fontWeight: '700',
    marginBottom: 2,
  },
  subtitle: {
    color: theme.colors.gray[500],
    fontWeight:400
  },
  link: {
    color: theme.colors.primary[700],
    fontWeight: '700',
    marginTop: 8,
  },
});


