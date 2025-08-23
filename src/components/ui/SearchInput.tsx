import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, FlatList, TouchableWithoutFeedback, Pressable } from 'react-native';
import Input from './Input';
import Typography from './Typography';
import theme from '../../theme';
import { Product } from '../../redux/apis/product.api';

interface SearchInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  style?: any;
  searchResults?: Product[];
  onSelectResult?: (product: Product) => void;
  isLoading?: boolean;
  disabled?: boolean;
}

const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChangeText,
  placeholder,
  style,
  searchResults = [],
  onSelectResult,
  isLoading = false,
  disabled = false,
}) => {
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    setShowResults(value.length > 0 && searchResults.length > 0);
  }, [value, searchResults]);

  const handleSelectResult = (product: Product) => {
    setShowResults(false);
    onSelectResult?.(product);
  };

  const renderSearchResult = ({ item }: { item: Product }) => (
    <Pressable
      style={({ pressed }) => [
        styles.resultItem,
        pressed && styles.resultItemPressed
      ]}
      onPress={() => handleSelectResult(item)}
    >
      <View style={styles.resultContent}>
        <View>
          <Typography variant="textMd" style={styles.productName}>
            {item.productName}
          </Typography>
          <Typography variant="textSm" style={styles.productCategory}>
            {item.category}
          </Typography>
        </View>
        
        {item.variants.length > 0 && (
          <Typography variant="textSm" style={styles.variantCount}>
            {item.variants.length} variant{item.variants.length > 1 ? 's' : ''} available
          </Typography>
        )}
      </View>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <Input
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        style={style}
        disabled={disabled}
      />
      
      {showResults && (
        <TouchableWithoutFeedback onPress={() => setShowResults(false)}>
          <View style={styles.dropdownContainer}>
            <FlatList
              data={searchResults}
              keyExtractor={(item) => item.id.toString()}
              renderItem={renderSearchResult}
              style={styles.dropdownList}
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}
              keyboardShouldPersistTaps="handled"
              scrollEnabled={true}
              bounces={false}
              indicatorStyle="black"
            />
          </View>
        </TouchableWithoutFeedback>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    zIndex: 9999,
  },
  dropdownContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: theme.colors.gray[50],
    borderRadius: 8,
    maxHeight: 200,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    zIndex: 9999,
    overflow: 'hidden',
  },
  dropdownList: {
    padding: 4,
    flex: 1,
  },
  resultItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: 'white',
    marginBottom: 2,
    zIndex: 9999,
  },
  resultItemPressed: {
    backgroundColor: theme.colors.gray[100],
    transform: [{ scale: 0.98 }],
  },
  resultContent: {
    gap: 4,
    display:'flex',
    flexDirection:'row',
    justifyContent:'space-between'
  },
  productName: {
    color: theme.colors.gray[900],
    fontWeight: '600',
  },
  productCategory: {
    color: theme.colors.gray[600],
    fontWeight: '500',
  },
  variantCount: {
    color: theme.colors.primary[600],
    fontWeight: '500',
  },
});

export default SearchInput; 




