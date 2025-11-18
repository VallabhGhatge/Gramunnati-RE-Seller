import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { NavigationService } from '../utils/NavigationService';
import BackIcon from '../assets/icons/BackIcon';
import Typography from '../components/ui/Typography';
import { Divider } from 'react-native-paper';
import theme from '../theme';

const EnquiriesScreen = () => {
  const { t } = useTranslation();

  // TODO: Replace with actual enquiries data from API
  const enquiries: any[] = [];

  const renderItem = ({ item }: any) => {
    return (
      <View style={styles.enquiryCard}>
        <Typography variant="textSm" style={styles.enquiryTitle}>
          {item.title || 'Enquiry'}
        </Typography>
        <Typography variant="textXs" style={styles.enquirySubtitle}>
          {item.date || new Date().toLocaleDateString()}
        </Typography>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.row1}>
        <TouchableOpacity onPress={() => NavigationService.navigate('MainTabs', { screen: 'Home' })}>
          <BackIcon />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.label}>{t('tabs.enquiries')}</Typography>
      </View>
      <Divider />

      <View style={styles.contentContainer}>
        {enquiries.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Typography variant="textSm" style={styles.emptyText}>
              {t('enquiries.noEnquiries')}
            </Typography>
          </View>
        ) : (
          <FlatList
            data={enquiries}
            keyExtractor={(item, index) => item.id || String(index)}
            renderItem={renderItem}
            contentContainerStyle={styles.enquiriesList}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

export default EnquiriesScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF'
  },
  label: {
  },
  row1: {
    display: 'flex',
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    padding: 16
  },
  contentContainer: {
    flex: 1,
    padding: 16,
  },
  enquiriesList: {
    padding: 4,
    paddingBottom: 40,
  },
  enquiryCard: {
    backgroundColor: theme.colors.gray[50],
    borderRadius: 16,
    padding: 20,
  },
  enquiryTitle: {
    color: theme.colors.gray[900],
    fontWeight: '600',
    marginBottom: 8,
  },
  enquirySubtitle: {
    color: theme.colors.gray[500],
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: theme.colors.gray[500],
  },
});

