import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import React, { useState } from 'react'
import Typography from '../components/ui/Typography'
import theme from '../theme'
import { useTranslation } from 'react-i18next'
import { SafeAreaView } from 'react-native-safe-area-context'
import BackIcon from '../assets/icons/BackIcon'
import Input from '../components/ui/Input'
import SearchIcon from '../components/icons/SearchIcon'
import { NavigationService } from '../utils/NavigationService'
import Button from '../components/ui/Button'
import AddIcon from '../components/icons/AddIcon'
import { Divider } from 'react-native-paper'

const Productscreen = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'inventory' | 'other'>('inventory');
  const [searchText, setSearchText] = useState("")

  const handleAddProduct = () => {
    NavigationService.navigate('AddProduct');
  };

  const renderInventoryContent = () => (
    <View style={styles.contentContainer}>
      <Input
        value={searchText}
        onChangeText={setSearchText}
        placeholder={t('Search for products...')}
        style={styles.input}
        startIcon={<SearchIcon size={24} />}
      />
      
      {/* Floating Add Product Button */}
      {/* <TouchableOpacity
        style={styles.floatingButton}
        onPress={handleAddProduct}
        activeOpacity={0.8}
      >
        <Typography variant="textMd" style={styles.floatingButtonText}>
          + Add Product
        </Typography>
      </TouchableOpacity> */}
      <Button title={t('Add Product')} onPress={handleAddProduct} style={styles.floatingButton} startIcon={<AddIcon size={20} />}/>
    </View>
  );

  const renderOtherSellerContent = () => (
    <View style={styles.contentContainer}>
      <Typography variant="textLg" style={styles.contentTitle}>
        Other Seller Products
      </Typography>
      <Typography variant="textMd" style={styles.contentText}>
        View and manage products from other sellers in your network.
      </Typography>
      {/* Add your other seller-specific content here */}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.row1}>
        <BackIcon />
        <Typography variant="displayXs" style={styles.label}>{t('Manage Products')}</Typography>
      </View>
      <Divider />

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'inventory' && styles.activeTab]}
          onPress={() => setActiveTab('inventory')}
        >
          <Typography
            variant="textMd"
            style={[styles.tabText, activeTab === 'inventory' && styles.activeTabText]}
          >
            {t('Inventory')}
          </Typography>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'other' && styles.activeTab]}
          onPress={() => setActiveTab('other')}
        >
          <Typography
            variant="textMd"
            style={[styles.tabText, activeTab === 'other' && styles.activeTabText]}
          >
            {t('Other Seller')}
          </Typography>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      {activeTab === 'inventory' ? renderInventoryContent() : renderOtherSellerContent()}
    </SafeAreaView>
  )
}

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
    padding:16
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.primary[600],
  },
  tabText: {
    color: theme.colors.gray[500],
    fontWeight: '500',
  },
  activeTabText: {
    color: theme.colors.primary[600],
    fontWeight: '600',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 16,
    position: 'relative',
  },
  contentTitle: {
    color: theme.colors.gray[900],
    marginBottom: 8,
    fontWeight: '600',
  },
  contentText: {
    color: theme.colors.gray[700],
    lineHeight: 20,
  },
  input: {
    width: '100%',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  floatingButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
})

export default Productscreen

