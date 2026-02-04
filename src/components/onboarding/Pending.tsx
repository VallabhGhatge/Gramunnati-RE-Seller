import React from 'react';
import { View, StyleSheet, Dimensions, ImageBackground, Platform, TouchableOpacity, ScrollView } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import Typography from '../ui/Typography';
import Button from '../ui/Button';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../types/auth-stack-param.type';
import SuccessIcon from '../../assets/icons/SuccessIcon';
import TimerIcon from '../../assets/icons/TimerIcon';
import AlertCircleIcon from '../../assets/icons/AlertCircleIcon';
import theme from '../../theme';
import { useTranslation } from 'react-i18next';
import HoldIcon from '../../assets/icons/Holdicon';
import RejectIcon from '../../assets/icons/RejectIcon';
import { useAuth } from '../../context/AuthContext';
import RefreshIcon from '../../assets/icons/RefreshIcon';
import { RejectedStep } from '../../types/onboarding';

const { width, height } = Dimensions.get('window');

// Function to get the appropriate icon based on status
const getStatusIcon = (status: SellerStatus) => {
    switch (status) {
        case 'SUBMITTED':
            return <TimerIcon />;
        case 'APPROVED':
            return <SuccessIcon />;
        case 'ON_HOLD':
            return <HoldIcon />;
        case 'REJECTED':
            return <RejectIcon />;
        default:
            return <AlertCircleIcon size={126} color="#073318" />;
    }
};

const content = {
    SUBMITTED: {
        title: "Application Submitted!",
        subtitle: "Thank you for registering! Your application is under review",
        chipLabel: "Approval Pending"
    },
    UNDER_REVIEW: {
        title: "Application Under Review",
        subtitle: "Thank you for registering! Your application is under review",
        chipLabel: "Approval Pending"
    },
    APPROVED: {
        title: "You're All Set to Start Selling!",
        subtitle: "Thank you for registering! Your application is under review",
        chipLabel: "Application Approved"
    },
    ON_HOLD: {
        title: "Application On Hold",
        subtitle: "Thank you for registering! Your application is under review",
        chipLabel: "Application On-Hold"
    },
    REJECTED: {
        title: "Application Rejected!",
        subtitle: "We’ve reviewed your application, and unfortunately, it does not meet the approval criteria at this time",
        chipLabel: "Application Rejected"
    }
} as const;

type SellerStatus = keyof typeof content;

interface PendingProps {
    SellerInfo: {
        status: SellerStatus;
    };
    onRefresh?: () => void;
    rejectedSteps?: RejectedStep[];
    remarks?: string | null;
    onNavigateToStep?: (step: number) => void;
}

const Pending: React.FC<PendingProps> = ({ SellerInfo, onRefresh, rejectedSteps = [], remarks, onNavigateToStep }) => {
    const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
    const { t } = useTranslation();
    const { setonboardingstatus } = useAuth();

    const svgHeight = Platform.OS === 'android' ? height + 60 : height;
    const svgWidth = Platform.OS === 'android' ? width + 60 : width + 40;

    // Parse remarks JSON if available
    let parsedRemarks: { remark?: string; action?: string } | null = null;
    if (remarks) {
        try {
            parsedRemarks = JSON.parse(remarks);
        } catch (e) {
            // If parsing fails, use remarks as is
            parsedRemarks = { remark: remarks };
        }
    }

    const handleSubmit = () => {
        if (SellerInfo?.status === "APPROVED") {
            setonboardingstatus(true)
            console.log("Start Selling")
        } else if (SellerInfo?.status === "ON_HOLD" && rejectedSteps && rejectedSteps.length > 0 && onNavigateToStep) {
            // Navigate to the first rejected step (lowest step number)
            const firstRejectedStep = Math.min(...rejectedSteps.map(rs => rs.step));
            onNavigateToStep(firstRejectedStep);
        } else {
            console.log("Back to Home")
        }
    }

    return (
        <View style={styles.container}>
            {/* SVG Radial Gradient Background */}
            <Svg
                height={svgHeight}
                width={svgWidth}
                style={[StyleSheet.absoluteFill, { left: Platform.OS === 'android' ? -50 : -20 }]}
            >
                <Defs>
                    <RadialGradient
                        id="grad"
                        cx="50%"
                        cy="3%"
                        rx={Platform.OS === 'android' ? "300%" : "262.95%"}
                        ry={Platform.OS === 'android' ? "100%" : "98.855%"}
                        fx="50%"
                        fy="0%"
                    >
                        <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                        <Stop offset="5%" stopColor="#FFFFFF" stopOpacity="1" />
                        <Stop offset="65%" stopColor="#A9D600" stopOpacity="1" />
                        <Stop offset="100%" stopColor="#014a1e" stopOpacity="1" />
                    </RadialGradient>
                </Defs>
                <Rect x="0" y="0" width={svgWidth} height={svgHeight} fill="url(#grad)" />
            </Svg>
            {/* Grain Overlay */}
            <ImageBackground
                source={require('../../assets/Grain.png')}
                style={StyleSheet.absoluteFill}
                imageStyle={{
                    resizeMode: 'cover',
                    opacity: 0.45,
                    width: '100%',
                    height: '100%'
                }}
            >
                {/* Main Content */}
                <ScrollView 
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.contentContainer}>
                        <View style={styles.iconWrapper}>
                            {getStatusIcon(SellerInfo?.status)}
                        </View>
                        <Typography variant="displaySm" style={styles.title}>
                            {SellerInfo?.status === "ON_HOLD" && rejectedSteps && rejectedSteps.length > 0 
                                ? "Document Invalid!" 
                                : content[SellerInfo?.status].title}
                        </Typography>
                        <Typography variant="textSm" style={styles.subtitle}>
                            {SellerInfo?.status === "ON_HOLD" && rejectedSteps && rejectedSteps.length > 0
                                ? parsedRemarks?.remark || "Your uploaded documents were found to be invalid. Please re-upload valid documents to continue with your seller registration"
                                : content[SellerInfo?.status].subtitle}
                        </Typography>

                        <View style={[styles.chip, { backgroundColor: `${SellerInfo?.status}` === "APPROVED" ? "#ECFDF3" : "#FFE4E6" }]}>
                            <View style={[styles.dot, { backgroundColor: `${SellerInfo?.status}` === "APPROVED" ? "#12B76A" : "#B54708", borderRadius: 10 }]} />
                            <Typography variant="textSm" style={[styles.chipText, { color: `${SellerInfo?.status}` === "APPROVED" ? "#014A1E" : "#B54708" }]}>{`${content[SellerInfo?.status].chipLabel}`}</Typography>
                        </View>

                        {/* Show rejected steps when ON_HOLD */}
                        {SellerInfo?.status === "ON_HOLD" && rejectedSteps && rejectedSteps.length > 0 && (
                            <View style={styles.rejectedStepsContainer}>
                                <View style={styles.rejectedStepsCard}>
                                    <View style={styles.rejectedStepsHeader}>
                                        <View style={[styles.dot, { backgroundColor: "#B54708", marginRight: 8 }]} />
                                        <Typography variant="textSm" style={styles.rejectedStepsTitle}>
                                            Application On-Hold
                                        </Typography>
                                    </View>
                                    <Typography variant="textSm" style={styles.rejectedStepsDescription}>
                                        Our team has reviewed your details and provided detailed feedback as below
                                    </Typography>
                                    <View style={styles.rejectedStepsList}>
                                        {[...rejectedSteps]
                                            .sort((a, b) => a.step - b.step)
                                            .map((rejectedStep, index) => (
                                                <View key={rejectedStep.step} style={styles.rejectedStepItem}>
                                                    <Typography variant="textSm" style={styles.rejectedStepText}>
                                                        Step {rejectedStep.step} {rejectedStep.reason}
                                                    </Typography>
                                                </View>
                                            ))}
                                    </View>
                                </View>
                            </View>
                        )}

                        {
                            (`${SellerInfo?.status}` === "SUBMITTED" || `${SellerInfo?.status}` === "UNDER_REVIEW") &&
                            <>
                                <View style={styles.progressContainer}>
                                    {/* <View style={styles.progressLine} /> */}
                                    <View style={styles.progressStep}>
                                        <View style={[styles.stepDot, styles.completedDot]} />
                                        <Typography variant="textSm" style={styles.stepText}>{SellerInfo?.status === "SUBMITTED" ? "Registration Submitted" : "Registration Submitted"}</Typography>
                                    </View>
                                    <View style={styles.progressStep}>
                                        <View style={[styles.stepDot, styles.completedDot]} />
                                        <Typography variant="textSm" style={[styles.stepText, styles.pendingText]}>Under Review</Typography>
                                    </View>
                                    <View style={styles.progressStep}>
                                        <View style={[styles.stepDot, styles.pendingDot]} />
                                        <Typography variant="textSm" style={[styles.stepText, styles.pendingText]}>Approved / Rejected</Typography>
                                    </View>
                                </View>
                                <View style={styles.footer}>
                                    <Typography variant="textXs" style={styles.footerText}>
                                        We'll notify you once your profile is verified
                                    </Typography>
                                </View>

                                {/* Refresh Button - Show for SUBMITTED, UNDER_REVIEW, ON_HOLD, and REJECTED statuses */}
                                {
                                    onRefresh && (
                                        `${SellerInfo?.status}` === "SUBMITTED" ||
                                        `${SellerInfo?.status}` === "UNDER_REVIEW" ||
                                        `${SellerInfo?.status}` === "ON_HOLD" ||
                                        `${SellerInfo?.status}` === "REJECTED"
                                    ) &&
                                    <TouchableOpacity onPress={onRefresh} style={{paddingVertical:32}}>
                                        <RefreshIcon size={22} color={theme.colors.primary[600]} />
                                    </TouchableOpacity>
                                }
                            </>
                        }
                    </View>
                </ScrollView>


                {
                    !(`${SellerInfo?.status}` === "SUBMITTED") &&
                    <View style={styles.buttonContainer}>
                        <Button
                            onPress={handleSubmit}
                            title={SellerInfo?.status === "APPROVED" ? "Start Selling" : SellerInfo?.status === "ON_HOLD" ? "Upload Again" : "Contact Us"}
                        // loading={isLoading}
                        // disabled={isLoading || !isFormValid}
                        />
                    </View>
                }



            </ImageBackground>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 24,
    },
    contentContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    buttonContainer: {
        padding: 24,
        paddingBottom: 32,
        width: '100%',
    },
    refreshButtonContainer: {
        paddingHorizontal: 24,
        paddingBottom: 24,
        width: '100%',
    },
    iconWrapper: {
        marginBottom: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    defaultIconBg: {
        backgroundColor: theme.colors.gray[900],
        borderRadius: 24,
        padding: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        textAlign: 'center',
        marginTop: 0,
        fontWeight: 'bold',
    },
    subtitle: {
        marginTop: 6,
        textAlign: 'center',
        marginBottom: 18,
        color: theme.colors.gray[900],
        fontWeight: 500,
        paddingInline: 12
    },
    button: {
        width: '100%',
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFAEB',
        paddingVertical: 4,
        paddingHorizontal: 16,
        borderRadius: 100,
        marginBottom: 12,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#F79009',
        marginRight: 8,
    },
    chipText: {
        fontWeight: '500',
    },
    progressContainer: {
        position: 'relative',
        marginTop: 12
    },
    progressLine: {
        position: 'absolute',
        left: 12,
        top: 20,
        bottom: 20,
        width: 2,
        backgroundColor: '#E5E7EB',
    },
    progressStep: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    stepDot: {
        width: 8,
        height: 8,
        borderRadius: 12,
        marginRight: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    completedDot: {
        backgroundColor: '#014A1E',
    },
    activeDot: {
        backgroundColor: '#014A1E',
    },
    pendingDot: {
        backgroundColor: '#E5E7EB',
    },
    stepText: {
        color: '#014A1E',
        fontWeight: 'bold',
    },
    pendingText: {
        color: theme.colors.primary[500],
        fontWeight: 500
    },
    footer: {
        paddingHorizontal: 24,
        marginTop: 12,
        backgroundColor: "#FFFFFF4D",
        paddingVertical: 8,
        borderRadius: 24
    },
    footerText: {
        color: '#014A1E',
        textAlign: 'center',
        fontWeight: '500',
    },
    rejectedStepsContainer: {
        width: '100%',
        marginTop: 24,
        paddingHorizontal: 0,
    },
    rejectedStepsCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
        width: '100%',
    },
    rejectedStepsHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    rejectedStepsTitle: {
        color: '#B54708',
        fontWeight: '600',
        fontSize: 14,
    },
    rejectedStepsDescription: {
        color: theme.colors.gray[700],
        marginBottom: 16,
        fontSize: 13,
        lineHeight: 18,
    },
    rejectedStepsList: {
        marginTop: 8,
    },
    rejectedStepItem: {
        marginBottom: 12,
        paddingLeft: 8,
    },
    rejectedStepText: {
        color: theme.colors.gray[700],
        fontSize: 13,
        lineHeight: 18,
    },
});

export default Pending; 