import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Typography from '../components/ui/Typography';
import theme from '../theme';
import LogoutIcon from '../assets/icons/LogoutIcon';

const ProfileScreen = () => {
  const { logout } = useAuth();

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Profile</Text>
        
        <TouchableOpacity 
          style={styles.logoutSection} 
          onPress={logout}
          activeOpacity={0.7}
        >
          <LogoutIcon color={theme.colors.error[600]} size={20} />
          <Typography variant="textSm" style={styles.logoutButtonText}>
            Logout
          </Typography>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    textAlign: 'center',
  },
  logoutSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 'auto',
    paddingBottom: 40,
  },
  logoutButton: {
    borderColor: '#D92D20',
  },
  logoutButtonText: {
    color: theme.colors.error[600], 
    fontWeight: '500',
  },
});

export default ProfileScreen; 