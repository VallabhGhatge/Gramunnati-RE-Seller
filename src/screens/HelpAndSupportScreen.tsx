import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import Typography from '../components/ui/Typography';
import theme from '../theme';
import BackIcon from '../assets/icons/BackIcon';
import RightArrowIcon2 from '../assets/icons/RightArrowIcon2';
import { NavigationService } from '../utils/NavigationService';
import { useGetComplaintsQuery } from '../redux/apis/complaint.api';
import { Complaint } from '../types/complaint.type';

const HelpAndSupportScreen = () => {
  const { t } = useTranslation();
  const { data: complaintsData, isLoading, error } = useGetComplaintsQuery();

  const handleBack = () => {
    NavigationService.goBack();
  };

  const handleRaiseComplaint = () => {
    NavigationService.navigate('RaiseComplaint');
  };

  const handleViewDetails = (complaint: Complaint) => {
    // TODO: Navigate to complaint details screen
    console.log('View details for complaint:', complaint.ticketId);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return theme.colors.warning[500];
      case 'IN_PROGRESS':
        return theme.colors.primary[500];
      case 'RESOLVED':
        return theme.colors.success[500];
      case 'CLOSED':
        return theme.colors.gray[500];
      default:
        return theme.colors.gray[500];
    }
  };

  const getStatusBackgroundColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return theme.colors.warning[50];
      case 'IN_PROGRESS':
        return theme.colors.primary[50];
      case 'RESOLVED':
        return theme.colors.success[50];
      case 'CLOSED':
        return theme.colors.gray[50];
      default:
        return theme.colors.gray[50];
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: '2-digit'
    });
  };

  const ComplaintCard: React.FC<{ complaint: Complaint }> = ({ complaint }) => (
    <View style={styles.complaintCard}>
      <View style={styles.complaintHeader}>
        <View style={styles.complaintIdContainer}>
          <Typography variant="textXs" style={styles.complaintIdLabel}>
            {t('profile.ticketId')}
          </Typography>
          <Typography variant="textSm" style={styles.complaintIdValue} numberOfLines={2} ellipsizeMode="tail">
            {complaint.ticketId}
          </Typography>
        </View>
        <View style={{display:'flex', alignItems:'flex-end'}}>
          <View style={[styles.statusContainer, { backgroundColor: getStatusBackgroundColor(complaint.status) }]}>
            <View style={[styles.statusDot, { backgroundColor: getStatusColor(complaint.status) }]} />
            <Typography variant="textSm" style={[styles.statusText, { color: getStatusColor(complaint.status) }]}>
              {complaint.status}
            </Typography>
          </View>
          <Typography variant="textSm" style={styles.dateText}>
            {formatDate(complaint.dateRaised)}
          </Typography>
        </View>
      </View>
      
      
      <View style={styles.subjectContainer}>
        <Typography variant="textXs" style={styles.subjectLabel}>
          {t('profile.subject')}
        </Typography>
        <Typography variant="textSm" style={styles.subjectValue} numberOfLines={2} ellipsizeMode="tail">
          {complaint.ticketCategory}
        </Typography>
      </View>
      
      <View style={{ backgroundColor: '#F4F7FE', padding:16 }}>
        <TouchableOpacity
          style={styles.viewDetailsButton}
          onPress={() => handleViewDetails(complaint)}
          activeOpacity={0.7}
        >
          <Typography variant="textSm" style={styles.viewDetailsText} numberOfLines={1} ellipsizeMode="tail">
            {t('profile.viewDetails')}
          </Typography>
          <RightArrowIcon2 color={theme.colors.primary[600]} width={16} height={16} />
        </TouchableOpacity>
      </View>
      
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <BackIcon color={theme.colors.gray[800]} size={24} />
        </TouchableOpacity>
        <Typography variant='displayXs' style={styles.headerTitle} numberOfLines={2} ellipsizeMode="tail">
          {t('profile.helpAndSupportTitle')}
        </Typography>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary[600]} />
            <Typography variant="textMd" style={styles.loadingText}>
              {t('profile.loadingComplaints')}
            </Typography>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Typography variant="textMd" style={styles.errorText}>
              {t('profile.failedToLoadComplaints')}
            </Typography>
          </View>
        ) : (
          <>
            {complaintsData?.r?.data && complaintsData.r.data.length > 0 ? (
              complaintsData.r.data.map((complaint) => (
                <ComplaintCard key={complaint.id} complaint={complaint} />
              ))
            ) : (
              <View style={styles.emptyContainer}>
                <Typography variant="textMd" style={styles.emptyText}>
                  {t('profile.noComplaintsFound')}
                </Typography>
                <Typography variant="textSm" style={styles.emptySubText}>
                  {t('profile.youHaventRaisedAnyComplaints')}
                </Typography>
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* Raise Complaint Button */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity 
          style={styles.raiseComplaintButton}
          onPress={handleRaiseComplaint}
          activeOpacity={0.8}
        >
          <Typography variant="textLg" style={styles.raiseComplaintButtonText}>
            {t('profile.raiseComplaint')}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 20,
    gap: 4,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[100],
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    color: theme.colors.gray[800],
    fontWeight: 'bold',
    flex: 1,
    marginRight: 8,
  },
  headerSpacer: {
    width: 32,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    color: theme.colors.gray[600],
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  errorText: {
    color: theme.colors.error[600],
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: theme.colors.gray[600],
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubText: {
    color: theme.colors.gray[500],
    textAlign: 'center',
  },
  complaintCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.gray[100],
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  complaintHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap:16,
    padding:16,
  },
  complaintIdContainer: {
    flex: 1,
    minWidth: 0, // Allow text to wrap properly
  },
  complaintIdLabel: {
    color: theme.colors.gray[500],
    marginBottom: 2,
    fontWeight:400
  },
  complaintIdValue: {
    color: theme.colors.gray[800],
    fontWeight: '600',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  dateText: {
    color: theme.colors.gray[500],
    marginBottom: 12,
    fontWeight:400,
    marginRight:4
  },
  subjectContainer: {
    marginBottom: 16,
    paddingHorizontal:16,
    flex: 1,
    minWidth: 0, // Allow text to wrap properly
  },
  subjectLabel: {
    color: theme.colors.gray[500],
    marginBottom: 2,
    fontWeight:400
  },
  subjectValue: {
    color: theme.colors.gray[800],
    fontWeight: '500',
  },
  viewDetailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end'
  },
  viewDetailsText: {
    color: theme.colors.primary[600],
    marginRight: 4,
    fontWeight: '500',
  },
  bottomContainer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[100],
  },
  raiseComplaintButton: {
    backgroundColor: theme.colors.primary[600],
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  raiseComplaintButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default HelpAndSupportScreen;
