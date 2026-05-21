import React, { useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  SafeAreaView, 
  ScrollView, 
  Dimensions,
  Modal,
  Alert,
  ActivityIndicator
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
// FIXED FOR EXPO SDK 54 - USING LEGACY API
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

const { width, height } = Dimensions.get('window');

const HealthReportScreen = ({ onBack }) => {
  const [pdfPreviewVisible, setPdfPreviewVisible] = useState(false);
  const [qrCodeVisible, setQrCodeVisible] = useState(false);
  const [shareLinkVisible, setShareLinkVisible] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const secureLink = "https://carecell.app/report/487391-SCD-SS";
  const cloudinaryPdfUrl = "https://res.cloudinary.com/denaqakxw/image/upload/v1779298978/carecell_opeyemi_clinical_report_iaqxht.pdf";

  const chartData = [
    { label: 'PDF', value: 5, height: 100 },
    { label: 'QR Code', value: 3, height: 60 },
    { label: 'Link', value: 7, height: 140 },
  ];

  const timelineData = [
    { date: '2025-12-11', title: 'Acute Chest Syndrome (ACS) Prophylaxis Alert', desc: 'The RAMM algorithm identified a sustained elevated respiratory baseline during active rest cycles. Prophylactic protocols initiated. Crisis averted.' },
    { date: '2025-11-28', title: 'Hematology Panel Integration (Comprehensive Baseline)', desc: 'Standard automated laboratory integration completed. Baseline levels verified: HbF measured at stable 15.2%, Total Hb verified at 7.8 g/dL.' },
    { date: '2025-11-29', title: 'NSCDIR Bone Marrow Transplant Referral Trigger', desc: 'High-resolution genomic marker comparisons confirmed a matching full-sibling donor sequence with a high-probability score (8/10 HLA markers matched).' },
    { date: '2025-04-01', title: 'Newborn Screening (NBS) Confirmation Log', desc: 'Confirmatory dry-blood spot testing metrics uploaded directly from target regional diagnostic facility. Definitive diagnosis established.' }
  ];

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      const filename = "carecell_opeyemi_clinical_report.pdf";
      
      const fileUri = FileSystem.documentDirectory + filename;

      const downloadResult = await FileSystem.downloadAsync(
        cloudinaryPdfUrl,
        fileUri
      );

      setIsDownloading(false);
      setPdfPreviewVisible(false);

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(downloadResult.uri);
      } else {
        Alert.alert("Saved", "The PDF has been successfully downloaded to your device.");
      }
    } catch (error) {
      setIsDownloading(false);
      Alert.alert("Download Error", "Could not complete PDF transfer. Please verify your internet connection.");
      console.error(error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Uniform Header Structure */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Ionicons name="chevron-back" size={28} color="#B22222" />
        </TouchableOpacity>
        <View style={{ marginLeft: 10 }}>
          <Text style={styles.headerTitle}>Health Report</Text>
          <Text style={styles.headerSubtitle}>Share your health data securely</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Clinician Data Access Activity */}
        <Text style={styles.sectionLabel}>Clinician Data Access Activity</Text>
        
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Access Methods (Last 30 Days)</Text>
            <Ionicons name="eye-outline" size={20} color="#EAB308" />
          </View>

          {/* Bar Chart */}
          <View style={styles.barChartContainer}>
             <View style={styles.yAxis}>
                <Text style={styles.axisText}>8</Text>
                <Text style={styles.axisText}>6</Text>
                <Text style={styles.axisText}>4</Text>
                <Text style={styles.axisText}>2</Text>
                <Text style={styles.axisText}>0</Text>
             </View>
             <View style={styles.barsArea}>
                {chartData.map((item, index) => (
                  <View key={index} style={styles.barWrapper}>
                    <View style={[styles.bar, { height: item.height }]} />
                    <Text style={styles.barLabelText}>{item.label}</Text>
                  </View>
                ))}
             </View>
          </View>
          
          <View style={styles.divider} />
          <Text style={styles.totalAccessText}>Total Accesses: <Text style={{fontFamily: 'Brand-Bold'}}>15</Text></Text>
        </View>

        {/* Recent Access History */}
        <View style={styles.historyCard}>
          <Text style={styles.chartTitle}>Recent Access History</Text>
          
          <AccessItem hospital="Lagos University Hospital" date="Jan 10, 2026" type="PDF" />
          <AccessItem hospital="SCD Treatment Center" date="Jan 8, 2026" type="QR Code" color="#FEF9C3" textColor="#EAB308" />
          <AccessItem hospital="General Hospital SCD Treatment Center" date="Jan 8, 2026" type="QR Code" color="#FEF9C3" textColor="#EAB308" />
          <AccessItem hospital="General Hospital" date="Jan 5, 2026" type="Link" color="#DBEAFE" textColor="#3B82F6" />
        </View>

        {/* Share My History Section */}
        <Text style={styles.sectionLabel}>Share My History</Text>
        
        <ShareOption 
          icon="download" 
          title="Download PDF" 
          sub="Get a complete health report" 
          color="#B22222" 
          onPress={() => setPdfPreviewVisible(true)}
        />
        <ShareOption 
          icon="qrcode" 
          title="Create QR Code" 
          sub="Quick scan access for clinicians" 
          color="#EAB308" 
          onPress={() => setQrCodeVisible(true)}
        />
        <ShareOption 
          icon="link" 
          title="Create Secure Shareable Link" 
          sub="Share with time-limited access" 
          color="#3B82F6" 
          onPress={() => setShareLinkVisible(true)}
        />

        {/* Control Footer */}
        <View style={styles.controlBox}>
           <Feather name="shield" size={20} color="#EAB308" style={{ marginRight: 12 }} />
           <View style={{ flex: 1 }}>
              <Text style={styles.controlTitle}>You are always in control</Text>
              <Text style={styles.controlSub}>Data is shared only with your consent. You can revoke access at any time.</Text>
           </View>
        </View>

      </ScrollView>

      {/* ================= MODAL 1: OPEN SANS CLINICAL PDF PREVIEW ================= */}
      <Modal animationType="slide" transparent={true} visible={pdfPreviewVisible} onRequestClose={() => setPdfPreviewVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.pdfOverlayWindow}>
            
            <View style={styles.overlayHeaderBar}>
              <Text style={styles.overlayBarTitle}>carecell_opeyemi_clinical_report.pdf</Text>
              <View style={styles.overlayHeaderActions}>
                {/* DOWNLOAD BUTTON */}
                <TouchableOpacity 
                  onPress={handleDownload}
                  style={styles.downloadActionButton}
                  disabled={isDownloading}
                >
                  {isDownloading ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Feather name="download" size={18} color="#FFFFFF" />
                  )}
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setPdfPreviewVisible(false)} style={styles.closeActionButton}>
                  <Feather name="x" size={22} color="#4B5563" />
                </TouchableOpacity>
              </View>
            </View>

            {/* High Fidelity Paper Emulated Preview Content Canvas */}
            <ScrollView contentContainerStyle={styles.pdfPaperContainer} showsVerticalScrollIndicator={false}>
              
              <View style={styles.pdfPdfHeaderBanner}>
                <Text style={styles.pdfPdfHeaderTitle}>CareCell Clinician Portal</Text>
                <Text style={styles.pdfPdfHeaderSubtitle}>Longitudinal Care & Cure Management (LCCM)</Text>
              </View>

              <View style={styles.pdfPdfProfileSection}>
                <View style={styles.pdfPdfPatientRow}>
                  <Text style={styles.pdfPdfPatientName}>Patient Record: Owoade Opeyemi</Text>
                  <Text style={styles.pdfPdfMetaTimestamp}>Generated: 2026-05-20 18:32 WAT</Text>
                </View>

                {/* Dashboard Cards Inside Report Grid */}
                <View style={styles.pdfPdfSummaryGrid}>
                  <View style={[styles.pdfPdfSummaryCard, styles.pdfCardScd]}>
                    <Text style={styles.pdfCardLabel}>SCD STATUS</Text>
                    <Text style={styles.pdfCardVal}>Sickle Cell Anemia</Text>
                    <Text style={styles.pdfCardSub}>Genotype: HbSS</Text>
                  </View>
                  <View style={[styles.pdfPdfSummaryCard, styles.pdfCardAge]}>
                    <Text style={styles.pdfCardLabel}>CURRENT AGE</Text>
                    <Text style={styles.pdfCardVal}>8 Months</Text>
                    <Text style={styles.pdfCardSub}>DOB: 2025-09-12</Text>
                  </View>
                  <View style={[styles.pdfPdfSummaryCard, styles.pdfCardBmt]}>
                    <Text style={styles.pdfCardLabel}>BMT ELIGIBILITY</Text>
                    <Text style={styles.pdfCardVal}>High-Potential Match</Text>
                    <Text style={styles.pdfCardSub}>Matched Sibling (AA)</Text>
                  </View>
                </View>
              </View>

              <Text style={styles.pdfPdfSectionHeader}>Longitudinal Clinical Timeline Events</Text>
              {timelineData.map((item, index) => (
                <View key={index} style={styles.pdfPdfTimelineItem}>
                  <View style={styles.pdfPdfTimelineMetaRow}>
                    <Text style={styles.pdfPdfEventTitle}>{item.title}</Text>
                    <Text style={styles.pdfPdfEventDate}>{item.date}</Text>
                  </View>
                  <Text style={styles.pdfPdfEventDesc}>{item.desc}</Text>
                </View>
              ))}

              <Text style={styles.pdfPdfSectionHeader}>Detailed Hematology Profile Breakdown</Text>
              <View style={styles.pdfTableContainer}>
                <View style={styles.pdfTableHeaderRow}>
                  <Text style={[styles.pdfCell, { fontWeight: '700', flex: 1.5 }]}>PARAMETER</Text>
                  <Text style={[styles.pdfCell, { fontWeight: '700' }]}>VALUE</Text>
                  <Text style={[styles.pdfCell, { fontWeight: '700', flex: 1.2 }]}>REF RANGE</Text>
                </View>
                <View style={styles.pdfTableBodyRow}>
                  <Text style={[styles.pdfCell, { flex: 1.5 }]}>Fetal Hemoglobin (HbF)</Text>
                  <Text style={styles.pdfCell}>15.2 %</Text>
                  <Text style={[styles.pdfCell, { flex: 1.2 }]}>&gt; 10.0 %</Text>
                </View>
                <View style={styles.pdfTableBodyRow}>
                  <Text style={[styles.pdfCell, { flex: 1.5 }]}>Total Hemoglobin (Hb)</Text>
                  <Text style={styles.pdfCell}>7.8 g/dL</Text>
                  <Text style={[styles.pdfCell, { flex: 1.2 }]}>6.5 - 9.5 g/dL</Text>
                </View>
                <View style={styles.pdfTableBodyRow}>
                  <Text style={[styles.pdfCell, { flex: 1.5 }]}>Reticulocyte Count</Text>
                  <Text style={styles.pdfCell}>11.4 %</Text>
                  <Text style={[styles.pdfCell, { flex: 1.2 }]}>8.0 - 15.0 %</Text>
                </View>
              </View>

              <Text style={styles.pdfPdfFooterStamp}>
                CareCell Certified Authentication Seal • Link ID: 487391-SCD-SS • Cryptographic Sign-Off Key Verified Natively
              </Text>

            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ================= MODAL 2: POPUP STATIC QR WINDOW ================= */}
      <Modal animationType="fade" transparent={true} visible={qrCodeVisible} onRequestClose={() => setQrCodeVisible(false)}>
        <View style={styles.modalCenteredBackdrop}>
          <View style={styles.qrAlertBox}>
            <View style={styles.alertHeaderRow}>
              <Text style={styles.qrAlertTitle}>Patient Record QR Code</Text>
              <TouchableOpacity onPress={() => setQrCodeVisible(false)}>
                <Feather name="x" size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.qrCodeGraphicBody}>
              <MaterialCommunityIcons name="qrcode-scan" size={140} color="#1F2937" />
            </View>
            
            <Text style={styles.qrFooterCaption}>Static Encrypted Reference Token for Owoade Opeyemi</Text>
          </View>
        </View>
      </Modal>

      {/* ================= MODAL 3: SECURE SHAREABLE LINK WITH CLINICIAN INSTRUCTIONS ================= */}
      <Modal animationType="fade" transparent={true} visible={shareLinkVisible} onRequestClose={() => setShareLinkVisible(false)}>
        <View style={styles.modalCenteredBackdrop}>
          <View style={styles.secureLinkAlertBox}>
            <View style={styles.alertHeaderRow}>
              <View style={styles.shieldIconFlex}>
                <MaterialCommunityIcons name="shield-check" size={22} color="#3B82F6" />
                <Text style={styles.secureAlertTitle}>Secure Shareable Link</Text>
              </View>
              <TouchableOpacity onPress={() => setShareLinkVisible(false)}>
                <Feather name="x" size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.instructionTextBox}>
              <Feather name="info" size={14} color="#1D4ED8" style={{ marginTop: 2, marginRight: 8 }} />
              <Text style={styles.instructionText}>
                Paste this unique, secure link (via the result portal/QR code) to instantly pull the patient's complete CareCell record on the Clinician Portal.
              </Text>
            </View>

            <View style={styles.urlDisplayContainer}>
              <Text style={styles.secureUrlText} numberOfLines={1}>{secureLink}</Text>
              <TouchableOpacity 
                onPress={() => {
                  Alert.alert("Link Copied", "Secure link verification copied to clipboard successfully.");
                  setShareLinkVisible(false);
                }}
                style={styles.copyInlineButton}
              >
                <Feather name="copy" size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
};

// Sub-components
const AccessItem = ({ hospital, date, type, color = "#FEE2E2", textColor = "#B22222" }) => (
  <View style={styles.historyItem}>
    <View style={{ flex: 1 }}>
      <Text style={styles.hospitalName}>{hospital}</Text>
      <Text style={styles.accessDate}>{date}</Text>
    </View>
    <View style={[styles.typeBadge, { backgroundColor: color }]}>
      <Text style={[styles.typeText, { color: textColor }]}>{type}</Text>
    </View>
  </View>
);

const ShareOption = ({ icon, title, sub, color, onPress }) => (
  <TouchableOpacity style={styles.shareOptionCard} onPress={onPress} activeOpacity={0.7}>
    <View style={[styles.shareIconCircle, { backgroundColor: color }]}>
      <MaterialCommunityIcons name={icon} size={24} color="#FFF" />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={styles.shareTitle}>{title}</Text>
      <Text style={styles.shareSub}>{sub}</Text>
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF9F1' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 10 },
  headerTitle: { fontSize: 22, fontFamily: 'Brand-Bold', color: '#1F2937' },
  headerSubtitle: { fontSize: 13, color: '#6B5E5E' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  sectionLabel: { fontSize: 16, fontFamily: 'Brand-Bold', color: '#4B3F3F', marginBottom: 15, marginTop: 10 },
  
  // Chart Styles
  chartCard: { backgroundColor: '#FFF', borderRadius: 24, padding: 20, marginBottom: 20, elevation: 2 },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  chartTitle: { fontSize: 14, fontFamily: 'Brand-Bold', color: '#4B3F3F' },
  barChartContainer: { flexDirection: 'row', height: 180, alignItems: 'flex-end' },
  yAxis: { height: '100%', justifyContent: 'space-between', paddingRight: 10 },
  axisText: { fontSize: 10, color: '#9CA3AF' },
  barsArea: { flex: 1, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', borderLeftWidth: 1, borderBottomWidth: 1, borderColor: '#F3F4F6' },
  barWrapper: { alignItems: 'center', width: '25%' },
  bar: { width: '100%', backgroundColor: '#8B0000', borderRadius: 4 },
  barLabelText: { fontSize: 10, color: '#6B5E5E', marginTop: 8 },
  divider: { height: 1, backgroundColor: '#F3F4F6', marginVertical: 15 },
  totalAccessText: { fontSize: 13, color: '#6B5E5E' },

  // History Styles
  historyCard: { backgroundColor: '#FFF', borderRadius: 24, padding: 20, marginBottom: 25 },
  historyItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F9FAFB' },
  hospitalName: { fontSize: 13, fontFamily: 'Brand-Medium', color: '#1F2937' },
  accessDate: { fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  typeBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  typeText: { fontSize: 10, fontFamily: 'Brand-Bold' },

  // Share Styles
  shareOptionCard: { backgroundColor: '#FFF', borderRadius: 20, padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  shareIconCircle: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  shareTitle: { fontSize: 14, fontFamily: 'Brand-Bold', color: '#1F2937' },
  shareSub: { fontSize: 11, color: '#6B5E5E', marginTop: 2 },

  // Control Footer
  controlBox: { backgroundColor: '#FEF9C3', borderRadius: 16, padding: 16, flexDirection: 'row', marginTop: 10 },
  controlTitle: { fontSize: 13, fontFamily: 'Brand-Bold', color: '#4B3F3F' },
  controlSub: { fontSize: 11, color: '#6B5E5E', marginTop: 4 },

  // MODAL ROOT OVERLAYS
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalCenteredBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  pdfOverlayWindow: { backgroundColor: '#F3F4F6', borderTopLeftRadius: 24, borderTopRightRadius: 24, height: height * 0.88, width: width },
  overlayHeaderBar: { height: 60, backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  overlayBarTitle: { fontSize: 13, fontWeight: '600', color: '#4B5563' },
  overlayHeaderActions: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  downloadActionButton: { backgroundColor: '#B22222', width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  closeActionButton: { width: 32, height: 32, justifyContent: 'center', alignItems: 'center' },

  // HIGH FIDELITY PAPER EMULATION DESIGN
  pdfPaperContainer: { backgroundColor: '#FFFFFF', margin: 12, padding: 18, borderRadius: 4, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  pdfPdfHeaderBanner: { backgroundColor: '#B22222', padding: 16, borderRadius: 6, marginBottom: 20 },
  pdfPdfHeaderTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  pdfPdfHeaderSubtitle: { color: '#FFFFFF', fontSize: 10, opacity: 0.85, marginTop: 2 },
  pdfPdfProfileSection: { borderBottomWidth: 2, borderBottomColor: '#F3F4F6', paddingBottom: 15, marginBottom: 15 },
  pdfPdfPatientRow: { marginBottom: 14 },
  pdfPdfPatientName: { fontSize: 15, fontWeight: '700', color: '#B22222' },
  pdfPdfMetaTimestamp: { fontSize: 10, color: '#6B7280', marginTop: 2 },
  pdfPdfSummaryGrid: { flexDirection: 'row', gap: 8, marginTop: 5 },
  pdfPdfSummaryCard: { flex: 1, borderRadius: 6, padding: 10 },
  pdfCardScd: { backgroundColor: '#FEF2F2', borderLeftWidth: 3, borderLeftColor: '#EF4444' },
  pdfCardAge: { backgroundColor: '#EFF6FF', borderLeftWidth: 3, borderLeftColor: '#3B82F6' },
  pdfCardBmt: { backgroundColor: '#F0FDF4', borderLeftWidth: 3, borderLeftColor: '#10B981' },
  pdfCardLabel: { fontSize: 8, fontWeight: '600', color: '#6B7280' },
  pdfCardVal: { fontSize: 11, fontWeight: '700', color: '#111827', marginTop: 2 },
  pdfCardSub: { fontSize: 8.5, color: '#4B5563', marginTop: 1 },
  pdfPdfSectionHeader: { fontSize: 11, fontWeight: '700', color: '#374151', textTransform: 'uppercase', marginTop: 20, marginBottom: 10, borderBottomWidth: 1, borderBottomColor: '#E5E7EB', paddingBottom: 4 },
  pdfPdfTimelineItem: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 6, padding: 12, marginBottom: 8 },
  pdfPdfTimelineMetaRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  pdfPdfEventTitle: { fontSize: 11, fontWeight: '700', color: '#111827', flex: 1, marginRight: 10 },
  pdfPdfEventDate: { fontSize: 10, color: '#9CA3AF', fontWeight: '600' },
  pdfPdfEventDesc: { fontSize: 10, color: '#4B5563', lineHeight: 14 },
  
  // PDF TABLE LAYOUT
  pdfTableContainer: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 6, overflow: 'hidden', marginVertical: 5 },
  pdfTableHeaderRow: { flexDirection: 'row', backgroundColor: '#F9FAFB', borderBottomWidth: 1, borderBottomColor: '#E5E7EB', padding: 8 },
  pdfTableBodyRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#F3F4F6', padding: 8 },
  pdfCell: { flex: 1, fontSize: 9.5, color: '#374151' },
  pdfPdfFooterStamp: { fontSize: 8, color: '#9CA3AF', textAlign: 'center', marginTop: 30, fontStyle: 'italic' },

  // QR POPUP WINDOW
  qrAlertBox: { width: width - 60, backgroundColor: '#FFFFFF', borderRadius: 24, padding: 22, alignItems: 'center' },
  alertHeaderRow: { flexDirection: 'row', width: '100%', justifyContent: 'space-between', alignItems: 'center' },
  qrAlertTitle: { fontSize: 15, fontWeight: 'bold', color: '#1F2937' },
  qrCodeGraphicBody: { padding: 20, backgroundColor: '#F9FAFB', borderRadius: 16, marginVertical: 20, borderWidth: 1, borderColor: '#E5E7EB' },
  qrFooterCaption: { fontSize: 11, color: '#6B7280', textAlign: 'center' },

  // SECURE SHAREABLE LINK POPUP
  secureLinkAlertBox: { width: width - 40, backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
  shieldIconFlex: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  secureAlertTitle: { fontSize: 14, fontWeight: 'bold', color: '#1F2937' },
  instructionTextBox: { flexDirection: 'row', backgroundColor: '#EFF6FF', padding: 12, borderRadius: 12, marginBottom: 15 },
  instructionText: { fontSize: 11, color: '#1D4ED8', flex: 1, lineHeight: 16 },
  urlDisplayContainer: { flexDirection: 'row', backgroundColor: '#F3F4F6', borderRadius: 12, paddingLeft: 14, height: 48, alignItems: 'center', justifyContent: 'space-between', overflow: 'hidden' },
  secureUrlText: { fontSize: 12, color: '#374151', flex: 1, marginRight: 10 },
  copyInlineButton: { backgroundColor: '#3B82F6', height: 48, width: 48, justifyContent: 'center', alignItems: 'center' }
});

export default HealthReportScreen;