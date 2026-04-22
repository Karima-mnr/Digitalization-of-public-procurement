// frontend/src/components/CahierChargesPDF.jsx
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

// Register fonts if needed
Font.register({
  family: 'Roboto',
  src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-light-webfont.ttf'
});

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Roboto',
    fontSize: 11,
  },
  header: {
    marginBottom: 30,
    textAlign: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 5,
    color: '#455A44',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
    backgroundColor: '#EAF7E9',
    padding: 8,
  },
  table: {
    marginTop: 10,
    marginBottom: 10,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingVertical: 8,
  },
  tableHeader: {
    backgroundColor: '#455A44',
    color: 'white',
    fontWeight: 'bold',
  },
  tableCell: {
    flex: 1,
    fontSize: 10,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 9,
    color: '#9CA3AF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 10,
  },
});

const CahierChargesPDF = ({ project }) => {
  const publishedDate = project.publicationDate ? new Date(project.publicationDate) : null;
  const deadlineDate = project.submissionDeadline ? new Date(project.submissionDeadline) : null;
  
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>CAHIER DES CHARGES</Text>
          <Text style={styles.subtitle}>Consultation N°: {project._id?.slice(-6) || 'N/A'}</Text>
          <Text>{project.projectName}</Text>
        </View>

        {/* Section 1: Informations Générales */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. INFORMATIONS GÉNÉRALES</Text>
          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { fontWeight: 'bold' }]}>Projet:</Text>
            <Text style={styles.tableCell}>{project.projectName}</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { fontWeight: 'bold' }]}>Type:</Text>
            <Text style={styles.tableCell}>{project.type === 'consultation' ? 'Consultation' : 'Bon de Commande'}</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { fontWeight: 'bold' }]}>Date de Publication:</Text>
            <Text style={styles.tableCell}>{publishedDate ? publishedDate.toLocaleDateString('fr-DZ') : 'N/A'}</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { fontWeight: 'bold' }]}>Date Limite de Soumission:</Text>
            <Text style={styles.tableCell}>{deadlineDate ? deadlineDate.toLocaleDateString('fr-DZ') : 'N/A'}</Text>
          </View>
        </View>

        {/* Section 2: Lots et Spécifications Techniques */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. LOTS ET SPÉCIFICATIONS TECHNIQUES</Text>
          {project.technicalDocs?.lots?.map((lot, idx) => (
            <View key={idx} style={{ marginBottom: 15 }}>
              <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>Lot {lot.lotId}: {lot.lotName}</Text>
              <View style={styles.table}>
                <View style={[styles.tableRow, styles.tableHeader]}>
                  <Text style={[styles.tableCell, { color: 'white' }]}>Désignation</Text>
                  <Text style={[styles.tableCell, { color: 'white', textAlign: 'center' }]}>Quantité</Text>
                  <Text style={[styles.tableCell, { color: 'white', textAlign: 'center' }]}>Unité</Text>
                  <Text style={[styles.tableCell, { color: 'white', textAlign: 'right' }]}>Prix Unitaire</Text>
                </View>
                {lot.items?.map((item, itemIdx) => (
                  <View key={itemIdx} style={styles.tableRow}>
                    <Text style={styles.tableCell}>{item.designation}</Text>
                    <Text style={[styles.tableCell, { textAlign: 'center' }]}>{item.quantity}</Text>
                    <Text style={[styles.tableCell, { textAlign: 'center' }]}>{item.unit}</Text>
                    <Text style={[styles.tableCell, { textAlign: 'right' }]}>{item.price?.toLocaleString()} DA</Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>

        {/* Section 3: Critères de Sélection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. CRITÈRES DE SÉLECTION</Text>
          <Text>{project.technicalDocs?.selectionCriteria || 'Non spécifié'}</Text>
          <Text style={{ marginTop: 10, fontWeight: 'bold' }}>Durée d\'exécution:</Text>
          <Text>{project.technicalDocs?.duration || 'Non spécifié'}</Text>
        </View>

        {/* Section 4: Aspects Légaux */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. ASPECTS LÉGAUX</Text>
          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { fontWeight: 'bold' }]}>Mode de Conclusion:</Text>
            <Text style={styles.tableCell}>{project.adminInfo?.procurementMethod || 'Non spécifié'}</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { fontWeight: 'bold' }]}>Mode de Paiement:</Text>
            <Text style={styles.tableCell}>{project.adminInfo?.paymentMethod || 'Non spécifié'}</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { fontWeight: 'bold' }]}>Garantie de Performance:</Text>
            <Text style={styles.tableCell}>{project.adminInfo?.performanceGuarantee || 'Non spécifié'}</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { fontWeight: 'bold' }]}>Pénalités de Retard:</Text>
            <Text style={styles.tableCell}>{project.adminInfo?.delayPenalties || 'Non spécifié'}</Text>
          </View>
        </View>

        {/* Section 5: Fournisseurs Invités */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. FOURNISSEURS INVITÉS</Text>
          {project.vendorSelection?.selectedVendors?.map((vendor, idx) => (
            <View key={idx} style={styles.tableRow}>
              <Text style={[styles.tableCell, { fontWeight: 'bold' }]}>{idx + 1}.</Text>
              <Text style={styles.tableCell}>{vendor.vendorName}</Text>
              <Text style={styles.tableCell}>{vendor.vendorEmail}</Text>
            </View>
          ))}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>Document généré le {new Date().toLocaleDateString('fr-DZ')}</Text>
          <Text>© 2024 - Tous droits réservés</Text>
        </View>
      </Page>
    </Document>
  );
};

export default CahierChargesPDF;