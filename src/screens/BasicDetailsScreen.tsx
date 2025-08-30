import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useGetMe } from '../hooks/useGetMe';
import Typography from '../components/ui/Typography';
import Input from '../components/ui/Input';
import BackIcon from '../assets/icons/BackIcon';
import theme from '../theme';

const BasicDetailsScreen = () => {
  const navigation = useNavigation();
  const { userData } = useGetMe();
  
  const [firstName, setFirstName] = useState(userData?.first_name || '');
  const [lastName, setLastName] = useState(userData?.last_name || '');
  const [email, setEmail] = useState(userData?.email || '');

  const handleBack = () => {
    navigation.goBack();
  };

  const handleSave = () => {
    // TODO: Implement save functionality
    console.log('Save basic details:', { firstName, lastName, email });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <BackIcon color={theme.colors.gray[800]} size={24} />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.headerTitle}>
          Basic Details
        </Typography>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* First Name Field */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            First name
          </Typography>
          <Input
            value={firstName}
            onChangeText={setFirstName}
            placeholder="Enter first name"
            style={styles.input}
          />
        </View>

        {/* Last Name Field */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            Last name
          </Typography>
          <Input
            value={lastName}
            onChangeText={setLastName}
            placeholder="Enter last name"
            style={styles.input}
          />
        </View>

        {/* Email Field */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            Email
          </Typography>
          <Input
            value={email}
            onChangeText={setEmail}
            placeholder="Enter email"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 20,
    gap: 4,
    paddingTop: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[100],
    borderWidth: 1,
    borderColor: theme.colors.gray[100],
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    color: theme.colors.gray[800],
    fontWeight: 'bold',
  },
  headerSpacer: {
    width: 32,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    color: theme.colors.gray[800],
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
});

export default BasicDetailsScreen;
