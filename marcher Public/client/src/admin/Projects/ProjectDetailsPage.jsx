import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import PublishConsultationModal from './components/PublishConsultationModal.jsx';
import api from '../../api/axios.js';
import {
  ArrowLeft, Save, Send, Layers, Package, DollarSign,
  CheckCircle, AlertCircle, Loader2, ChevronDown, ChevronUp,
  X, FlaskConical, Lock, Zap, FileText, Gavel,
  Edit2, Clock, BarChart3, Shield, Target, Radio,
  Briefcase, FileCheck, Calendar as CalendarIcon, Award, TrendingUp, Users,
  Eye, Printer, FileText as FileTextIcon, AlertTriangle, Download,
  UserCheck, UserX, Hourglass, Building2, Mail, Phone, Globe
} from 'lucide-react';

const calcAmount = i => (i.quantity ?? 0) * (i.price ?? 0);
const fmtMoney = n => new Intl.NumberFormat('fr-DZ').format(n ?? 0) + ' DA';

// Language translations for the page
const translations = {
  fr: {
    back: "Retour",
    consultation: "CONSULTATION",
    bonCommande: "BON COMMANDE",
    active: "ACTIF",
    draft: "BROUILLON",
    totalBudget: "Budget Total",
    activeLots: "Lots Actifs",
    totalItems: "Articles Totaux",
    progress: "Progression",
    consultationPipeline: "Pipeline de Consultation",
    steps: "5 étapes du workflow des marchés publics",
    stepsComplete: "Étapes Complétées",
    step1Name: "Créer",
    step1Label: "ÉTAPE 1",
    step2Name: "Lots & Articles",
    step2Label: "ÉTAPE 2",
    step3Name: "Docs Techniques",
    step3Label: "ÉTAPE 3",
    step4Name: "Cadre Juridique",
    step4Label: "ÉTAPE 4",
    step5Name: "Publier",
    step5Label: "ÉTAPE 5",
    technicalSpecs: "Spécifications Techniques",
    step2Desc: "Lots, articles & détection quantitative (Bureau Technique)",
    awaitingTechnical: "En attente de la soumission du Bureau Technique",
    noLots: "Aucun lot créé",
    selectionCriteria: "Critères de sélection",
    executionDuration: "Durée d'exécution",
    legalFramework: "Cadre Juridique",
    contractTerms: "Termes du contrat et conditions d'approvisionnement",
    methodOfConclusion: "Mode de Conclusion",
    methodOfPayment: "Mode de Paiement",
    performanceGuarantee: "Garantie de Performance",
    latePenalty: "Clause de Pénalité de Retard",
    notSpecified: "Non spécifié",
    saveLegalData: "Enregistrer les données juridiques",
    cancel: "Annuler",
    editing: "Modification...",
    saving: "Enregistrement...",
    readyForDeployment: "Prêt pour le déploiement",
    publicationPrerequisites: "Prérequis de publication",
    projectCreated: "Projet créé",
    lotsAndItems: "Lots et articles",
    technicalDocs: "Documents techniques",
    legalFrameworkShort: "Cadre juridique",
    allConditionsValidated: "Toutes les conditions validées",
    requirementsMet: "exigences remplies",
    launchPublication: "Lancer la publication",
    publicationDetails: "Détails de publication",
    timelineAndVendors: "Calendrier de consultation et sélection des fournisseurs",
    daysLeft: "jours restants",
    deadlinePassed: "Délai dépassé",
    closingSoon: "Fermeture imminente !",
    publicationDate: "Date de publication",
    submissionDeadline: "Date limite de soumission",
    offersOpening: "Ouverture des offres",
    invitedVendors: "Fournisseurs invités",
    showDetails: "Afficher les détails",
    hideDetails: "Masquer les détails",
    justification: "Justification",
    pending: "En attente",
    submitted: "Soumis",
    accepted: "Accepté",
    rejected: "Rejeté",
    editDates: "Modifier les dates",
    cahierCharges: "Cahier de Charges",
    publishConsultation: "Publier la consultation",
    loading: "Chargement des données...",
    projectNotFound: "Projet non trouvé",
    backToProjects: "Retour aux projets",
    legalClauses: "Clauses juridiques",
    methodOfConclusionRequired: "Mode de Conclusion",
    methodOfPaymentRequired: "Mode de Paiement",
    performanceGuaranteeLabel: "Garantie de Performance",
    latePenaltyClause: "Clause de Pénalité de Retard",
    selectVendors: "Sélectionner les fournisseurs",
    setTimeline: "Définir le calendrier",
    selectVendorsToInvite: "Sélectionner les fournisseurs à inviter",
    configureDates: "Configurer les dates de consultation",
    selectionRules: "Règles de sélection",
    lessThan3: "Moins de 3 fournisseurs",
    notAllowed: "Non autorisé - Minimum 3 requis",
    between3And6: "3 à 6 fournisseurs",
    justificationRequired: "Justification requise",
    moreThan7: "7+ fournisseurs",
    automaticallyAccepted: "Accepté automatiquement",
    searchVendors: "Rechercher des fournisseurs par nom ou email...",
    selectAll: "Tout sélectionner",
    deselectAll: "Tout désélectionner",
    selected: "sélectionné(s)",
    totalAvailable: "Total disponible",
    youNeedAtLeast: "Vous avez besoin d'au moins 3 fournisseurs. Actuellement sélectionné(s) :",
    continue: "Continuer",
    publicationTimeline: "Calendrier de publication",
    vendorsSelected: "fournisseurs sélectionnés",
    justificationProvided: "Justification fournie",
    publicationStartsToday: "La publication commence aujourd'hui - les fournisseurs seront notifiés immédiatement",
    lastDayForSubmissions: "Dernier jour pour soumettre les offres (jusqu'à 23:59)",
    offersWillOpenOn: "Les offres seront ouvertes le",
    at: "à",
    consultationTimelineSummary: "Résumé du calendrier de consultation",
    publication: "Publication",
    deadline: "Date limite",
    opening: "Ouverture",
    submissionPeriod: "Période de soumission",
    days: "jours",
    backToVendors: "Retour aux fournisseurs",
    close: "Fermer",
    print: "Imprimer"
  },
  ar: {
    back: "رجوع",
    consultation: "اِسْتِشَارَة",
    bonCommande: "أَمْر شِرَاء",
    active: "نَشِط",
    draft: "مَسْوَدَة",
    totalBudget: "الْمِيزَانِيَة الإِجْمَالِيَة",
    activeLots: "الْحِصَص النَّشِطَة",
    totalItems: "الْعَنَاصِر الإِجْمَالِيَة",
    progress: "التَّقَدُّم",
    consultationPipeline: "مَسَار الاِسْتِشَارَة",
    steps: "5 خَطَوَات لِعَمَلِيَّة الاشْتِرَاءَات الْعُمُومِيَة",
    stepsComplete: "خَطَوَات مُكَمَّلَة",
    step1Name: "إِنْشَاء",
    step1Label: "الْخَطْوَة 1",
    step2Name: "الْحِصَص وَالْعَنَاصِر",
    step2Label: "الْخَطْوَة 2",
    step3Name: "الْوَثَائِق التَّقْنِيَة",
    step3Label: "الْخَطْوَة 3",
    step4Name: "الإِطَار الْقَانُونِي",
    step4Label: "الْخَطْوَة 4",
    step5Name: "نَشْر",
    step5Label: "الْخَطْوَة 5",
    technicalSpecs: "الْمُوَاصَفَات التَّقْنِيَة",
    step2Desc: "الْحِصَص وَالْعَنَاصِر وَالْكَشْف الْكَمِّي (الْمَكْتَب التَّقْنِي)",
    awaitingTechnical: "بِانْتِظَار إِرْسَال الْمَكْتَب التَّقْنِي",
    noLots: "لَا تُوجَد حِصَص",
    selectionCriteria: "مَعَايِير الاِخْتِيَار",
    executionDuration: "مُدَّة التَّنْفِيذ",
    legalFramework: "الإِطَار الْقَانُونِي",
    contractTerms: "شُرُوط الْعَقْد وَظُرُوف التَّزْوِيد",
    methodOfConclusion: "طَرِيقَة الإِبْرَام",
    methodOfPayment: "طَرِيقَة الدَّفْع",
    performanceGuarantee: "ضَمَان حُسْن التَّنْفِيذ",
    latePenalty: "غَرَامَات التَّأْخِير",
    notSpecified: "غَيْر مُحَدَّد",
    saveLegalData: "حَفْظ الْبَيَانَات الْقَانُونِيَة",
    cancel: "إِلْغَاء",
    editing: "تَحْرِير...",
    saving: "جَارِي الْحَفْظ...",
    readyForDeployment: "جَاهِز لِلنَّشْر",
    publicationPrerequisites: "مُتَطَلَّبَات النَّشْر",
    projectCreated: "تَمَّ إِنْشَاء الْمَشْرُوع",
    lotsAndItems: "الْحِصَص وَالْعَنَاصِر",
    technicalDocs: "الْوَثَائِق التَّقْنِيَة",
    legalFrameworkShort: "الإِطَار الْقَانُونِي",
    allConditionsValidated: "تَمَّ التَّحَقُّق مِنْ جَمِيع الشُّرُوط",
    requirementsMet: "مُتَطَلَّب مُحَقَّق",
    launchPublication: "إِطْلَاق النَّشْر",
    publicationDetails: "تَفَاصِيل النَّشْر",
    timelineAndVendors: "الْجَدْوَل الزَّمَنِيّ لِلاِسْتِشَارَة وَاخْتِيَار الْمُوَرِّدِينَ",
    daysLeft: "يَوْمًا مُتَبَقِّيًا",
    deadlinePassed: "تَمَّ تَجَاوُز الْمُهْلَة",
    closingSoon: "يُغْلَق قَرِيبًا !",
    publicationDate: "تَارِيخ النَّشْر",
    submissionDeadline: "آخِر أَجَل لِلتَّقْدِيم",
    offersOpening: "فَتْح الْعُرُوض",
    invitedVendors: "الْمُوَرِّدُونَ الْمُدْعَوُونَ",
    showDetails: "إِظْهَار التَّفَاصِيل",
    hideDetails: "إِخْفَاء التَّفَاصِيل",
    justification: "التَّبْرِير",
    pending: "قَيْد الِانْتِظَار",
    submitted: "تَمَّ التَّقْدِيم",
    accepted: "مُقْبُول",
    rejected: "مَرْفُوض",
    editDates: "تَعْدِيل التَّوَارِيخ",
    cahierCharges: "دَفْتَر الشُّرُوط",
    publishConsultation: "نَشْر الاِسْتِشَارَة",
    loading: "جَارِي تَحْمِيل الْبَيَانَات...",
    projectNotFound: "الْمَشْرُوع غَيْر مَوْجُود",
    backToProjects: "رُجُوع إِلَى الْمَشَارِيع",
    legalClauses: "الْبُنُود الْقَانُونِيَة",
    methodOfConclusionRequired: "طَرِيقَة الإِبْرَام",
    methodOfPaymentRequired: "طَرِيقَة الدَّفْع",
    performanceGuaranteeLabel: "ضَمَان التَّنْفِيذ",
    latePenaltyClause: "بُنْد غَرَامَات التَّأْخِير",
    selectVendors: "اخْتِيَار الْمُوَرِّدِينَ",
    setTimeline: "تَعْيِين الْجَدْوَل الزَّمَنِيّ",
    selectVendorsToInvite: "اخْتِر الْمُوَرِّدِينَ لِلدَّعْوَة",
    configureDates: "تَهْيِئَة تَوَارِيخ الاِسْتِشَارَة",
    selectionRules: "قَوَاعِد الاِخْتِيَار",
    lessThan3: "أَقَل مِن 3 مُوَرِّدِينَ",
    notAllowed: "غَيْر مَسْمُوح - الْحَدّ الْأَدْنَى 3",
    between3And6: "3 إِلَى 6 مُوَرِّدِينَ",
    justificationRequired: "التَّبْرِير مَطْلُوب",
    moreThan7: "7+ مُوَرِّدِينَ",
    automaticallyAccepted: "مَقْبُول تِلْقَائِيًّا",
    searchVendors: "بَحْث عَن مُوَرِّد بِالِاسْم أَو الْبَرِيد...",
    selectAll: "اخْتِيَار الْكُل",
    deselectAll: "إِلْغَاء اخْتِيَار الْكُل",
    selected: "مُخْتَار",
    totalAvailable: "الْمَجْمُوع الْمُتَاح",
    youNeedAtLeast: "أَنْتَ بِحَاجَة إِلَى 3 مُوَرِّدِينَ عَلَى الْأَقَل. الْمُخْتَار حَالِيًّا:",
    continue: "مُتَابَعَة",
    publicationTimeline: "الْجَدْوَل الزَّمَنِيّ لِلنَّشْر",
    vendorsSelected: "مُوَرِّدًا مُخْتَارًا",
    justificationProvided: "تَمَّ تَقْدِيم التَّبْرِير",
    publicationStartsToday: "يَبْدَأ النَّشْر الْيَوْم - سَيَتِمّ إِعْلَام الْمُوَرِّدِينَ فَوْرًا",
    lastDayForSubmissions: "آخِر يَوْم لِتَقْدِيم الْعُرُوض (حَتَّى 23:59)",
    offersWillOpenOn: "سَتُفْتَح الْعُرُوض يَوْم",
    at: "السَّاعَة",
    consultationTimelineSummary: "مُلَخَّص الْجَدْوَل الزَّمَنِيّ لِلاِسْتِشَارَة",
    publication: "النَّشْر",
    deadline: "آخِر أَجَل",
    opening: "الْفَتْح",
    submissionPeriod: "فَتْرَة التَّقْدِيم",
    days: "يَوْمًا",
    backToVendors: "رُجُوع إِلَى الْمُوَرِّدِينَ",
    close: "إِغْلَاق",
    print: "طِبَاعَة"
  },
  en: {
    back: "Back",
    consultation: "CONSULTATION",
    bonCommande: "PURCHASE ORDER",
    active: "ACTIVE",
    draft: "DRAFT",
    totalBudget: "Total Budget",
    activeLots: "Active Lots",
    totalItems: "Total Items",
    progress: "Progress",
    consultationPipeline: "Consultation Pipeline",
    steps: "5-step procurement workflow",
    stepsComplete: "Steps Complete",
    step1Name: "Create",
    step1Label: "STEP 1",
    step2Name: "Lots & Items",
    step2Label: "STEP 2",
    step3Name: "Tech Docs",
    step3Label: "STEP 3",
    step4Name: "Legal",
    step4Label: "STEP 4",
    step5Name: "Publish",
    step5Label: "STEP 5",
    technicalSpecs: "Technical Specifications",
    step2Desc: "Lots, items & quantitative detection (Technical Office)",
    awaitingTechnical: "Awaiting Technical Office submission",
    noLots: "No lots created",
    selectionCriteria: "Selection Criteria",
    executionDuration: "Execution Duration",
    legalFramework: "Legal Framework",
    contractTerms: "Contract terms & procurement conditions",
    methodOfConclusion: "Method of Conclusion",
    methodOfPayment: "Method of Payment",
    performanceGuarantee: "Performance Guarantee",
    latePenalty: "Late Penalty Clause",
    notSpecified: "Not specified",
    saveLegalData: "Save Legal Data",
    cancel: "Cancel",
    editing: "Editing...",
    saving: "Saving...",
    readyForDeployment: "Ready for Deployment",
    publicationPrerequisites: "Publication Prerequisites",
    projectCreated: "Project Created",
    lotsAndItems: "Lots & Items",
    technicalDocs: "Technical Docs",
    legalFrameworkShort: "Legal Framework",
    allConditionsValidated: "All conditions validated",
    requirementsMet: "requirements met",
    launchPublication: "Launch Publication",
    publicationDetails: "Publication Details",
    timelineAndVendors: "Consultation timeline & vendor selection",
    daysLeft: "days left",
    deadlinePassed: "Deadline Passed",
    closingSoon: "Closing soon!",
    publicationDate: "Publication Date",
    submissionDeadline: "Submission Deadline",
    offersOpening: "Offers Opening",
    invitedVendors: "Invited Vendors",
    showDetails: "Show Details",
    hideDetails: "Hide Details",
    justification: "Justification",
    pending: "Pending",
    submitted: "Submitted",
    accepted: "Accepted",
    rejected: "Rejected",
    editDates: "Edit Dates",
    cahierCharges: "Specifications",
    publishConsultation: "Publish Consultation",
    loading: "Loading data...",
    projectNotFound: "Project not found",
    backToProjects: "Back to Projects",
    legalClauses: "Legal Clauses",
    methodOfConclusionRequired: "Method of Conclusion",
    methodOfPaymentRequired: "Method of Payment",
    performanceGuaranteeLabel: "Performance Guarantee",
    latePenaltyClause: "Late Penalty Clause",
    selectVendors: "Select Vendors",
    setTimeline: "Set Timeline",
    selectVendorsToInvite: "Select vendors to invite",
    configureDates: "Configure consultation dates",
    selectionRules: "Selection Rules",
    lessThan3: "Less than 3 vendors",
    notAllowed: "Not allowed - Minimum 3 required",
    between3And6: "3 to 6 vendors",
    justificationRequired: "Justification required",
    moreThan7: "7+ vendors",
    automaticallyAccepted: "Automatically accepted",
    searchVendors: "Search vendors by name or email...",
    selectAll: "Select All",
    deselectAll: "Deselect All",
    selected: "selected",
    totalAvailable: "Total available",
    youNeedAtLeast: "You need at least 3 vendors. Currently selected:",
    continue: "Continue",
    publicationTimeline: "Publication Timeline",
    vendorsSelected: "vendors selected",
    justificationProvided: "Justification provided",
    publicationStartsToday: "Publication starts today - vendors will be notified immediately",
    lastDayForSubmissions: "Last day for vendors to submit offers (until 23:59)",
    offersWillOpenOn: "Offers will be opened on",
    at: "at",
    consultationTimelineSummary: "Consultation Timeline Summary",
    publication: "Publication",
    deadline: "Deadline",
    opening: "Opening",
    submissionPeriod: "Submission period",
    days: "days",
    backToVendors: "Back to Vendors",
    close: "Close",
    print: "Print"
  }
};

const Toast = ({ msg, type, onClose }) => (
  <div className="fixed bottom-6 right-6 z-50 animate-slideInRight">
    <div className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl shadow-lg border ${
      type === 'error' 
        ? 'bg-red-50 border-red-200 text-red-700' 
        : 'bg-[#EAF7E9] border-[#455A44]/30 text-[#455A44]'
    }`}>
      {type === 'error' ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
      <span className="text-sm font-medium">{msg}</span>
      <button onClick={onClose} className="ml-2 p-0.5 rounded-md hover:bg-black/5 transition-colors">
        <X size={14} />
      </button>
    </div>
  </div>
);

const StatCard = ({ icon: Icon, label, value, color }) => {
  const colorMap = {
    green: 'bg-[#EAF7E9] text-[#455A44]',
    blue: 'bg-sky-50 text-sky-700',
    amber: 'bg-amber-50 text-amber-700',
    slate: 'bg-slate-100 text-slate-600'
  };
  const iconColorMap = {
    green: 'text-[#455A44]',
    blue: 'text-sky-600',
    amber: 'text-amber-600',
    slate: 'text-slate-500'
  };
  
  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 shadow-sm border border-white/40 hover:shadow-md transition-all hover:-translate-y-0.5">
      <div className={`w-10 h-10 rounded-xl ${colorMap[color]} flex items-center justify-center mb-3`}>
        <Icon className={`w-5 h-5 ${iconColorMap[color]}`} />
      </div>
      <p className="text-2xl font-bold text-slate-800 leading-tight">{value}</p>
      <p className="text-xs font-medium text-slate-500 mt-1 tracking-wide">{label}</p>
    </div>
  );
};

const StepTracker = ({ stepsComplete, t }) => {
  const steps = [
    { id: 1, name: t.step1Name, label: t.step1Label, icon: FileText },
    { id: 2, name: t.step2Name, label: t.step2Label, icon: Package },
    { id: 3, name: t.step3Name, label: t.step3Label, icon: FileCheck },
    { id: 4, name: t.step4Name, label: t.step4Label, icon: Gavel },
    { id: 5, name: t.step5Name, label: t.step5Label, icon: Send }
  ];
  
  const completedCount = stepsComplete.filter(Boolean).length;
  const progress = (completedCount / 5) * 100;

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-white/40">
      <div className="flex justify-between items-center mb-5">
        <div>
          <h3 className="text-base font-bold text-slate-800">{t.consultationPipeline}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{t.steps}</p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold text-[#455A44]">{completedCount}</p>
          <p className="text-[10px] text-slate-400 font-medium">{t.stepsComplete}</p>
        </div>
      </div>
      
      <div className="h-1 bg-slate-100 rounded-full mb-7 overflow-hidden">
        <div className="h-full bg-[#455A44] rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>
      
      <div className="flex justify-between relative">
        {steps.map((step, idx) => {
          const isCompleted = stepsComplete[idx];
          const isActive = !isCompleted && (idx === 0 || stepsComplete[idx - 1]);
          
          return (
            <div key={step.id} className="flex-1 text-center relative">
              {idx < steps.length - 1 && (
                <div className={`absolute top-5 left-1/2 w-full h-0.5 transition-colors duration-300 ${
                  isCompleted ? 'bg-[#455A44]' : 'bg-slate-100'
                }`} />
              )}
              <div className={`
                w-11 h-11 rounded-full mx-auto flex flex-col items-center justify-center relative z-10
                transition-all duration-200
                ${isCompleted 
                  ? 'bg-[#455A44] border-2 border-[#455A44]/30 shadow-sm' 
                  : isActive 
                    ? 'bg-white border-2 border-[#455A44] shadow-sm' 
                    : 'bg-slate-50 border border-slate-200'
                }
              `}>
                {isCompleted ? (
                  <CheckCircle size={18} className="text-white" />
                ) : (
                  <step.icon size={15} className={isActive ? 'text-[#455A44]' : 'text-slate-400'} />
                )}
              </div>
              <p className={`text-[9px] font-bold mt-2.5 tracking-wide ${
                isCompleted ? 'text-[#455A44]' : isActive ? 'text-slate-700' : 'text-slate-400'
              }`}>
                {step.label}
              </p>
              <p className={`text-[11px] font-semibold mt-0.5 ${
                isCompleted ? 'text-[#455A44]' : isActive ? 'text-slate-700' : 'text-slate-400'
              }`}>
                {step.name}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const LotsItemsTable = ({ lots, t }) => {
  const totalBudget = lots.reduce((s, l) => s + (l.items || []).reduce((ss, i) => ss + calcAmount(i), 0), 0);
  
  if (!lots.length) {
    return (
      <div className="text-center py-12 px-6 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
        <Package size={40} className="text-slate-400 mx-auto mb-3" />
        <p className="font-medium text-slate-500 text-sm">{t.noLots}</p>
        <p className="text-xs text-slate-400 mt-1">{t.awaitingTechnical}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-5">
        <div className="flex items-center gap-2">
          <Briefcase size={14} className="text-slate-400" />
          <span className="text-xs text-slate-500 font-medium">
            {lots.length} Lot{lots.length > 1 ? 's' : ''} · {lots.reduce((s, l) => s + (l.items?.length || 0), 0)} Items
          </span>
        </div>
        <div>
          <span className="text-sm text-slate-500">{t.totalBudget}: </span>
          <span className="text-xl font-bold text-[#455A44]">{fmtMoney(totalBudget)}</span>
        </div>
      </div>
      
      <div className="flex flex-col gap-3">
        {lots.map(lot => {
          const lotTotal = (lot.items || []).reduce((s, i) => s + calcAmount(i), 0);
          
          return (
            <div key={lot.lotId} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="px-5 py-3 bg-slate-50/80 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-[#EAF7E9] flex items-center justify-center">
                    <span className="text-xs font-bold text-[#455A44]">{lot.lotId}</span>
                  </div>
                  <span className="font-semibold text-sm text-slate-700">{lot.lotName}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-500">{lot.items?.length || 0} items</span>
                  <span className="text-sm font-semibold text-[#455A44]">{fmtMoney(lotTotal)}</span>
                </div>
              </div>
              
              {lot.items?.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 bg-[#455A44]">
                        <th className="text-left py-3 px-4 text-white font-semibold text-[11px] uppercase tracking-wider">{t.designation || 'Designation'}</th>
                        <th className="text-right py-3 px-4 text-white font-semibold text-[11px] uppercase tracking-wider">{t.quantity || 'Qty'}</th>
                        <th className="text-left py-3 px-4 text-white font-semibold text-[11px] uppercase tracking-wider">{t.unit || 'Unit'}</th>
                        <th className="text-right py-3 px-4 text-white font-semibold text-[11px] uppercase tracking-wider">{t.unitPrice || 'Unit Price'}</th>
                        <th className="text-right py-3 px-4 text-white font-semibold text-[11px] uppercase tracking-wider">{t.total || 'Total'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lot.items.map((item, idx) => (
                        <tr key={idx} className="border-b border-slate-50 hover:bg-slate-50/50">
                          <td className="py-2.5 px-4 font-medium text-slate-700">{item.designation}</td>
                          <td className="py-2.5 px-4 text-right font-mono text-slate-600">{item.quantity}</td>
                          <td className="py-2.5 px-4 text-slate-500">{item.unit}</td>
                          <td className="py-2.5 px-4 text-right font-mono text-slate-600">{fmtMoney(item.price)}</td>
                          <td className="py-2.5 px-4 text-right font-mono font-semibold text-[#455A44]">{fmtMoney(calcAmount(item))}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const TechnicalDocsPanel = ({ technicalDocs, t }) => {
  const isDone = technicalDocs?.isCompleted;
  
  if (!isDone) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-slate-50 to-white border-b border-slate-200 px-5 py-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#EAF7E9] flex items-center justify-center">
            <FlaskConical size={16} className="text-[#455A44]" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-bold text-[#455A44] tracking-wider">{t.step3Label}</span>
              <h3 className="text-sm font-bold text-slate-700">{t.technicalDocs}</h3>
            </div>
            <p className="text-[10px] text-slate-500 mt-0.5">{t.selectionCriteria} & timeline</p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-600 text-[10px] font-semibold border border-amber-200">
            <Clock size={9} /> {t.pending}
          </span>
        </div>
        <div className="py-12 px-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-slate-50 mx-auto mb-3 flex items-center justify-center">
            <Lock size={24} className="text-slate-400" />
          </div>
          <p className="font-medium text-slate-600 text-sm">{t.awaitingTechnical}</p>
          <p className="text-xs text-slate-400 mt-1">{t.technicalDocs} not yet submitted</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="bg-gradient-to-r from-[#EAF7E9] to-white border-b border-[#455A44]/10 px-5 py-4 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#EAF7E9] flex items-center justify-center">
          <FileCheck size={16} className="text-[#455A44]" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-bold text-[#455A44] tracking-wider">{t.step3Label}</span>
            <h3 className="text-sm font-bold text-slate-700">{t.technicalDocs}</h3>
          </div>
          <p className="text-[10px] text-slate-500 mt-0.5">Submitted by Technical Office</p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EAF7E9] text-[#455A44] text-[10px] font-semibold border border-[#455A44]/20">
          <CheckCircle size={9} /> {t.completed || 'Completed'}
        </span>
      </div>
      <div className="p-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-slate-50/50 rounded-xl border border-slate-100">
            <div className="flex items-center gap-2 mb-2">
              <Award size={14} className="text-[#455A44]" />
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">{t.selectionCriteria}</span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              {technicalDocs?.selectionCriteria || <span className="text-slate-400">—</span>}
            </p>
          </div>
          <div className="p-4 bg-slate-50/50 rounded-xl border border-slate-100">
            <div className="flex items-center gap-2 mb-2">
              <CalendarIcon size={14} className="text-[#455A44]" />
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">{t.executionDuration}</span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              {technicalDocs?.duration || <span className="text-slate-400">—</span>}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const LegalAspectsSection = ({ legalInfo, onSave, isStep2Complete, projectId, t }) => {
  const isDone = legalInfo?.isCompleted;
  const isBlocked = !isStep2Complete && !isDone;
  const [editing, setEditing] = useState(!isDone);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    legalClauses: legalInfo?.legalClauses || '',
    procurementMethod: legalInfo?.procurementMethod || '',
    paymentMethod: legalInfo?.paymentMethod || '',
    performanceGuarantee: legalInfo?.performanceGuarantee || '',
    delayPenalties: legalInfo?.delayPenalties || ''
  });

  useEffect(() => {
    setForm({
      legalClauses: legalInfo?.legalClauses || '',
      procurementMethod: legalInfo?.procurementMethod || '',
      paymentMethod: legalInfo?.paymentMethod || '',
      performanceGuarantee: legalInfo?.performanceGuarantee || '',
      delayPenalties: legalInfo?.delayPenalties || ''
    });
    if (legalInfo?.isCompleted) setEditing(false);
  }, [legalInfo]);

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  
  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.procurementMethod.trim() || !form.paymentMethod.trim()) {
      setError(`${t.methodOfConclusionRequired} and ${t.methodOfPaymentRequired} are required`);
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = {
        legalClauses: form.legalClauses || '',
        procurementMethod: form.procurementMethod,
        paymentMethod: form.paymentMethod,
        performanceGuarantee: form.performanceGuarantee || '',
        delayPenalties: form.delayPenalties || ''
      };
      
      const res = await api.put(`/projects/${projectId}/admin-info`, payload);
      if (res.data.status === 'success') {
        onSave(res.data.data.project);
        setEditing(false);
        setError('');
      } else {
        throw new Error(res.data.message || 'Save failed');
      }
    } catch (err) {
      console.error('Legal save error:', err);
      setError(err.response?.data?.message || err.message || 'Failed to save legal data');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="bg-gradient-to-r from-[#EAF7E9] to-white border-b border-slate-200 px-5 py-4 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#EAF7E9] flex items-center justify-center">
          <Gavel size={16} className="text-[#455A44]" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-bold text-[#455A44] tracking-wider">{t.step4Label}</span>
            <h3 className="text-sm font-bold text-slate-700">{t.legalFramework}</h3>
          </div>
          <p className="text-[10px] text-slate-500 mt-0.5">{t.contractTerms}</p>
        </div>
        {isDone && !editing && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EAF7E9] text-[#455A44] text-[10px] font-semibold border border-[#455A44]/20">
            <CheckCircle size={9} /> {t.completed || 'Completed'}
          </span>
        )}
        {isDone && !editing && (
          <button onClick={() => setEditing(true)} disabled={isBlocked} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/80 text-[#455A44] border border-[#455A44]/30 hover:bg-[#EAF7E9] transition-all disabled:opacity-50">
            <Edit2 size={11} /> {t.editDates || 'Edit'}
          </button>
        )}
      </div>
      
      <div className="p-6">
        {editing ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs flex items-center gap-2">
                <AlertCircle size={14} /> {error}
              </div>
            )}
            {isBlocked && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-2 text-amber-600 text-xs">
                <Lock size={14} /> {t.completeStep2First || 'Complete Step 2 (Lots & Items) first'}
              </div>
            )}
            
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1.5">{t.legalClauses}</label>
              <textarea 
                name="legalClauses" 
                value={form.legalClauses} 
                onChange={handleChange} 
                placeholder="General legal clauses, applicable laws, dispute resolution..."
                disabled={saving || isBlocked} 
                className="w-full px-3 py-2 bg-white/90 rounded-lg border border-slate-200 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#455A44]/40 focus:border-[#455A44] transition-all disabled:opacity-60"
                rows={2}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1.5">{t.methodOfConclusionRequired} <span className="text-red-400">*</span></label>
                <input type="text" name="procurementMethod" value={form.procurementMethod} onChange={handleChange} placeholder="Open tender / Restricted" disabled={saving || isBlocked} className="w-full px-3 py-2 bg-white/90 rounded-lg border border-slate-200 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#455A44]/40 focus:border-[#455A44] transition-all disabled:opacity-60" />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1.5">{t.methodOfPaymentRequired} <span className="text-red-400">*</span></label>
                <input type="text" name="paymentMethod" value={form.paymentMethod} onChange={handleChange} placeholder="30% advance, balance on delivery" disabled={saving || isBlocked} className="w-full px-3 py-2 bg-white/90 rounded-lg border border-slate-200 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#455A44]/40 focus:border-[#455A44] transition-all disabled:opacity-60" />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1.5">{t.performanceGuaranteeLabel}</label>
                <input type="text" name="performanceGuarantee" value={form.performanceGuarantee} onChange={handleChange} placeholder="5% of contract value" disabled={saving || isBlocked} className="w-full px-3 py-2 bg-white/90 rounded-lg border border-slate-200 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#455A44]/40 focus:border-[#455A44] transition-all disabled:opacity-60" />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1.5">{t.latePenaltyClause}</label>
                <input type="text" name="delayPenalties" value={form.delayPenalties} onChange={handleChange} placeholder="1‰ per day" disabled={saving || isBlocked} className="w-full px-3 py-2 bg-white/90 rounded-lg border border-slate-200 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#455A44]/40 focus:border-[#455A44] transition-all disabled:opacity-60" />
              </div>
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              {isDone && (
                <button type="button" onClick={() => setEditing(false)} className="px-4 py-1.5 rounded-lg text-xs font-medium text-slate-600 border border-slate-200 hover:bg-slate-50 transition-all">
                  {t.cancel}
                </button>
              )}
              <button type="submit" disabled={saving || isBlocked} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#455A44] text-white shadow-sm hover:bg-[#3a4d39] hover:-translate-y-px transition-all disabled:opacity-50">
                {saving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
                {saving ? t.saving : t.saveLegalData}
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {form.legalClauses && (
              <div className="col-span-2 p-3.5 bg-slate-50/50 rounded-xl border border-slate-100">
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">{t.legalClauses}</p>
                <p className="text-sm text-slate-700">{form.legalClauses}</p>
              </div>
            )}
            <div className="p-3.5 bg-slate-50/50 rounded-xl border border-slate-100">
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">{t.methodOfConclusionRequired}</p>
              <p className="text-sm text-slate-700">{form.procurementMethod || <span className="text-slate-400">{t.notSpecified}</span>}</p>
            </div>
            <div className="p-3.5 bg-slate-50/50 rounded-xl border border-slate-100">
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">{t.methodOfPaymentRequired}</p>
              <p className="text-sm text-slate-700">{form.paymentMethod || <span className="text-slate-400">{t.notSpecified}</span>}</p>
            </div>
            <div className="p-3.5 bg-slate-50/50 rounded-xl border border-slate-100">
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">{t.performanceGuaranteeLabel}</p>
              <p className="text-sm text-slate-700">{form.performanceGuarantee || <span className="text-slate-400">—</span>}</p>
            </div>
            <div className="p-3.5 bg-slate-50/50 rounded-xl border border-slate-100">
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">{t.latePenaltyClause}</p>
              <p className="text-sm text-slate-700">{form.delayPenalties || <span className="text-slate-400">—</span>}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const ReadinessCheck = ({ stepsComplete, canPublish, onPublish, t }) => {
  const items = [
    { label: t.projectCreated, complete: stepsComplete[0] },
    { label: t.lotsAndItems, complete: stepsComplete[1] },
    { label: t.technicalDocs, complete: stepsComplete[2] },
    { label: t.legalFrameworkShort, complete: stepsComplete[3] }
  ];
  
  return (
    <div className={`bg-white rounded-xl shadow-sm border overflow-hidden transition-all ${
      canPublish ? 'border-[#455A44]/30 shadow-md' : 'border-slate-200'
    }`}>
      <div className={`px-5 py-4 flex items-center gap-3 ${
        canPublish ? 'bg-gradient-to-r from-[#EAF7E9] to-white border-b border-[#455A44]/10' : 'bg-gradient-to-r from-slate-50 to-white border-b border-slate-200'
      }`}>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
          canPublish ? 'bg-[#EAF7E9]' : 'bg-slate-100'
        }`}>
          {canPublish ? <Zap size={16} className="text-[#455A44]" /> : <Lock size={16} className="text-slate-400" />}
        </div>
        <div className="flex-1">
          <h3 className={`text-sm font-bold ${canPublish ? 'text-[#455A44]' : 'text-slate-700'}`}>
            {canPublish ? t.readyForDeployment : t.publicationPrerequisites}
          </h3>
          <p className="text-[10px] text-slate-500 mt-0.5">
            {canPublish ? t.allConditionsValidated : `${items.filter(i => i.complete).length}/4 ${t.requirementsMet}`}
          </p>
        </div>
        {canPublish && (
          <button onClick={onPublish} className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold bg-[#455A44] text-white shadow-sm hover:bg-[#3a4d39] hover:-translate-y-px transition-all">
            <Send size={14} /> {t.launchPublication}
          </button>
        )}
      </div>
      <div className="p-6">
        <div className="grid grid-cols-4 gap-3">
          {items.map((item, idx) => (
            <div key={idx} className={`p-2.5 rounded-xl border ${
              item.complete 
                ? 'bg-[#EAF7E9] border-[#455A44]/20' 
                : 'bg-slate-50/50 border-slate-100'
            }`}>
              <div className="flex items-center gap-2">
                {item.complete 
                  ? <CheckCircle size={12} className="text-[#455A44]" /> 
                  : <div className="w-3 h-3 rounded-full bg-slate-300" />}
                <span className={`text-[11px] font-semibold ${
                  item.complete ? 'text-[#455A44]' : 'text-slate-500'
                }`}>{item.label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const VendorStatusBadge = ({ status, t }) => {
  const statusConfig = {
    pending: { icon: Hourglass, text: t.pending, color: 'bg-amber-100 text-amber-700 border-amber-200' },
    accepted: { icon: CheckCircle, text: t.accepted, color: 'bg-green-100 text-green-700 border-green-200' },
    rejected: { icon: UserX, text: t.rejected, color: 'bg-red-100 text-red-700 border-red-200' },
    submitted: { icon: FileCheck, text: t.submitted, color: 'bg-blue-100 text-blue-700 border-blue-200' }
  };
  
  const config = statusConfig[status] || statusConfig.pending;
  const Icon = config.icon;
  
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${config.color}`}>
      <Icon size={10} />
      {config.text}
    </span>
  );
};

const PublicationDetails = ({ project, onRefresh, t }) => {
  const [showVendorsList, setShowVendorsList] = useState(false);
  const [isEditingDates, setIsEditingDates] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editFormData, setEditFormData] = useState({
    submissionDeadline: '',
    offersOpeningTime: ''
  });
  const [openingTimeValue, setOpeningTimeValue] = useState('09:00');
  
  const publishedDate = project.publicationDate ? new Date(project.publicationDate) : null;
  const deadlineDate = project.submissionDeadline ? new Date(project.submissionDeadline) : null;
  const openingDate = project.offersOpeningTime ? new Date(project.offersOpeningTime) : null;
  
  const daysRemaining = deadlineDate ? Math.ceil((deadlineDate - new Date()) / (1000 * 60 * 60 * 24)) : 0;
  const isDeadlinePassed = daysRemaining < 0;
  
  const getVendorQuoteStatus = (vendorEmail) => {
    const mockStatuses = {
      'alpha@example.com': 'submitted',
      'beta@example.com': 'pending',
      'gamma@example.com': 'accepted',
      'delta@example.com': 'rejected'
    };
    return mockStatuses[vendorEmail] || 'pending';
  };
  
  useEffect(() => {
    if (project.submissionDeadline) {
      const deadline = new Date(project.submissionDeadline).toISOString().split('T')[0];
      setEditFormData({
        submissionDeadline: deadline,
        offersOpeningTime: project.offersOpeningTime || ''
      });
      if (project.offersOpeningTime) {
        const opening = new Date(project.offersOpeningTime);
        const hours = opening.getHours().toString().padStart(2, '0');
        const minutes = opening.getMinutes().toString().padStart(2, '0');
        setOpeningTimeValue(`${hours}:${minutes}`);
      }
    }
  }, [project]);
  
  const handleEditDates = () => {
    setIsEditingDates(true);
  };
  
  const handleUpdateDates = async () => {
    const deadlineStr = editFormData.submissionDeadline;
    const openingTimeStr = `${deadlineStr}T${openingTimeValue}:00`;
    const deadline = new Date(deadlineStr);
    const openingTime = new Date(openingTimeStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (deadline <= today) {
      alert('Submission deadline must be after today');
      return;
    }
    if (openingTime <= deadline) {
      alert('Offers opening time must be after submission deadline');
      return;
    }
    
    setLoading(true);
    try {
      const res = await api.put(`/projects/${project._id}/publish`, {
        publicationDate: project.publicationDate ? new Date(project.publicationDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        submissionDeadline: deadlineStr,
        offersOpeningTime: openingTimeStr
      });
      
      if (res.data.status === 'success') {
        setIsEditingDates(false);
        if (onRefresh) onRefresh();
        alert('Publication dates updated successfully!');
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update dates');
    } finally {
      setLoading(false);
    }
  };
  
  if (isEditingDates) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-white border-b border-blue-200 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center">
              <Edit2 size={16} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-700">{t.editDates}</h3>
              <p className="text-[10px] text-slate-500 mt-0.5">Modify publication dates</p>
            </div>
          </div>
          <button onClick={() => setIsEditingDates(false)} className="p-1 hover:bg-gray-100 rounded-lg">
            <X size={16} />
          </button>
        </div>
        
        <div className="p-6">
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Clock className="w-4 h-4 inline mr-2 text-amber-600" />
                {t.submissionDeadline}
              </label>
              <input 
                type="date"
                value={editFormData.submissionDeadline}
                onChange={(e) => setEditFormData({ ...editFormData, submissionDeadline: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#455A44]"
                min={new Date().toISOString().split('T')[0]}
                required
              />
              <p className="text-xs text-gray-500 mt-1">{t.lastDayForSubmissions}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Eye className="w-4 h-4 inline mr-2 text-purple-600" />
                {t.offersOpening}
              </label>
              <div className="grid grid-cols-2 gap-3">
                <input 
                  type="date"
                  value={editFormData.submissionDeadline}
                  disabled
                  className="w-full px-3 py-2 border rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
                />
                <input 
                  type="time"
                  value={openingTimeValue}
                  onChange={(e) => setOpeningTimeValue(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#455A44]"
                  step="60"
                  required
                />
              </div>
              <p className="text-xs text-blue-600 mt-2">
                {t.offersWillOpenOn} {new Date(editFormData.submissionDeadline).toLocaleDateString()} {t.at} {openingTimeValue}
              </p>
            </div>
          </div>
          
          <div className="mt-6 flex justify-end gap-3 pt-4 border-t">
            <button onClick={() => setIsEditingDates(false)} className="px-4 py-2 border rounded-lg font-medium hover:bg-gray-50">
              {t.cancel}
            </button>
            <button 
              onClick={handleUpdateDates}
              disabled={loading}
              className="px-4 py-2 bg-[#455A44] text-white rounded-lg font-medium hover:bg-[#3a4d39] flex items-center gap-2"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {t.saveLegalData}
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="bg-gradient-to-r from-[#EAF7E9] to-white border-b border-[#455A44]/10 px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#EAF7E9] flex items-center justify-center">
            <Send size={16} className="text-[#455A44]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-700">{t.publicationDetails}</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">{t.timelineAndVendors}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold ${
            isDeadlinePassed 
              ? 'bg-red-100 text-red-700' 
              : daysRemaining <= 3 
                ? 'bg-amber-100 text-amber-700'
                : 'bg-green-100 text-green-700'
          }`}>
            {isDeadlinePassed ? (
              <><AlertTriangle size={9} /> {t.deadlinePassed}</>
            ) : (
              <><Clock size={9} /> {daysRemaining} {t.daysLeft}</>
            )}
          </span>
          <button 
            onClick={handleEditDates}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
          >
            <Edit2 size={12} /> {t.editDates}
          </button>
        </div>
      </div>
      
      <div className="p-6">
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="p-3 bg-slate-50/50 rounded-lg text-center">
            <p className="text-[10px] font-semibold text-slate-500 uppercase mb-1">{t.publicationDate}</p>
            <p className="text-sm font-bold text-slate-800">
              {publishedDate ? publishedDate.toLocaleDateString() : 'Not set'}
            </p>
          </div>
          <div className={`p-3 rounded-lg text-center ${
            isDeadlinePassed ? 'bg-red-50' : daysRemaining <= 3 ? 'bg-amber-50' : 'bg-slate-50/50'
          }`}>
            <p className="text-[10px] font-semibold text-slate-500 uppercase mb-1">{t.submissionDeadline}</p>
            <p className={`text-sm font-bold ${
              isDeadlinePassed ? 'text-red-600' : daysRemaining <= 3 ? 'text-amber-600' : 'text-slate-800'
            }`}>
              {deadlineDate ? deadlineDate.toLocaleDateString() : 'Not set'}
            </p>
            {!isDeadlinePassed && daysRemaining <= 3 && daysRemaining > 0 && (
              <p className="text-[10px] text-amber-600 mt-1">⚠️ {t.closingSoon}</p>
            )}
          </div>
          <div className="p-3 bg-purple-50 rounded-lg text-center">
            <p className="text-[10px] font-semibold text-slate-500 uppercase mb-1">{t.offersOpening}</p>
            <p className="text-sm font-bold text-purple-700">
              {openingDate ? openingDate.toLocaleString() : 'Not set'}
            </p>
          </div>
        </div>
        
        <div className="border-t pt-4">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <Users size={14} className="text-[#455A44]" />
              <h4 className="text-sm font-semibold text-slate-700">
                {t.invitedVendors} ({project.vendorSelection?.vendorCount || 0})
              </h4>
            </div>
            <button 
              onClick={() => setShowVendorsList(!showVendorsList)}
              className="text-xs text-blue-600 hover:text-blue-700"
            >
              {showVendorsList ? t.hideDetails : t.showDetails}
            </button>
          </div>
          
          {project.vendorSelection?.justification && (
            <div className="mb-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
              <p className="text-xs font-semibold text-amber-700 mb-1">{t.justification}:</p>
              <p className="text-sm text-amber-800">{project.vendorSelection.justification}</p>
            </div>
          )}
          
          {showVendorsList && (
            <div className="grid grid-cols-1 gap-3 max-h-80 overflow-y-auto border rounded-lg p-3">
              {project.vendorSelection?.selectedVendors?.map((vendor, idx) => {
                const quoteStatus = getVendorQuoteStatus(vendor.vendorEmail);
                return (
                  <div key={idx} className="flex items-center justify-between p-3 bg-[#EAF7E9] rounded-lg hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-10 h-10 rounded-full bg-[#455A44]/20 flex items-center justify-center flex-shrink-0">
                        <Building2 size={18} className="text-[#455A44]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 text-sm">{vendor.vendorName}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="flex items-center gap-1 text-xs text-gray-500">
                            <Mail size={10} />
                            {vendor.vendorEmail}
                          </span>
                          {vendor.vendorPhone && (
                            <span className="flex items-center gap-1 text-xs text-gray-500">
                              <Phone size={10} />
                              {vendor.vendorPhone}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <VendorStatusBadge status={quoteStatus} t={t} />
                  </div>
                );
              })}
            </div>
          )}
          
          {!showVendorsList && project.vendorSelection?.selectedVendors?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {project.vendorSelection.selectedVendors.slice(0, 5).map((vendor, idx) => (
                <span key={idx} className="px-2 py-1 bg-[#EAF7E9] text-[#455A44] rounded-full text-xs">
                  {vendor.vendorName}
                </span>
              ))}
              {project.vendorSelection.selectedVendors.length > 5 && (
                <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded-full text-xs">
                  +{project.vendorSelection.selectedVendors.length - 5} more
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════════════════ */
export default function ProjectDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [toast, setToast] = useState(null);
  const [pageLanguage, setPageLanguage] = useState('fr');
  
  const t = translations[pageLanguage];
  
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };
  
  const fetchProject = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get(`/projects/${id}`);
      if (res.data.status === 'success') setProject(res.data.data.project);
    } catch (e) {
      console.error(e);
      showToast('Failed to load project', 'error');
    } finally {
      setLoading(false);
    }
  }, [id]);
  
  useEffect(() => { fetchProject(); }, [fetchProject]);
  
  const handleSaveLegalAspects = async (updatedProject) => {
    if (updatedProject) {
      setProject(updatedProject);
    } else {
      await fetchProject();
    }
    showToast('Legal framework saved successfully');
  };
  
  const handlePublish = async (publishData) => {
    try {
      setLoading(true);
      const res = await api.put(`/projects/${id}/publish`, {
        publicationDate: publishData.publicationDate,
        submissionDeadline: publishData.submissionDeadline,
        offersOpeningTime: publishData.offersOpeningTime
      });
      
      if (res.data.status === 'success') {
        setProject(res.data.data.project);
        setShowPublishModal(false);
        showToast('Consultation published successfully! Vendors have been notified by email.', 'success');
        await fetchProject();
      } else {
        showToast(res.data.message || 'Publish failed', 'error');
      }
    } catch (e) {
      console.error('Publish error:', e);
      showToast(e.response?.data?.message || 'Publish failed', 'error');
    } finally {
      setLoading(false);
    }
  };
  
  const handleDownloadCahierCharges = async (lang) => {
    try {
      setShowLanguageSelector(false);
      const loadingMsg = lang === 'fr' ? 'Génération du PDF en cours...' : lang === 'ar' ? 'جاري إنشاء ملف PDF...' : 'Generating PDF...';
      showToast(loadingMsg, 'info');
      
      const response = await api.get(`/cahier-charge/${project._id}?lang=${lang}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      const filename = `Cahier_Charges_${project.projectName.replace(/\s/g, '_')}_${lang.toUpperCase()}.pdf`;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      const successMsg = lang === 'fr' ? 'Cahier de charges téléchargé avec succès' : lang === 'ar' ? 'تم تحميل دفتر الشروط بنجاح' : 'Specifications downloaded successfully';
      showToast(successMsg, 'success');
    } catch (error) {
      console.error('Download error:', error);
      const errorMsg = lang === 'fr' ? 'Erreur lors du téléchargement' : lang === 'ar' ? 'خطأ في التحميل' : 'Download error';
      showToast(errorMsg, 'error');
    }
  };
  
  const lots = project?.technicalDocs?.lots ?? [];
  const totalLots = lots.length;
  const totalItems = lots.reduce((s, l) => s + (l.items?.length || 0), 0);
  const totalBudget = lots.reduce((s, l) => s + (l.items || []).reduce((ss, i) => ss + calcAmount(i), 0), 0);
  
  const stepsComplete = [
    !!project?.projectName,
    project?.technicalDocs?.isCompleted === true && totalLots > 0,
    project?.technicalDocs?.isCompleted === true,
    project?.adminInfo?.isCompleted === true,
    project?.status === 'published'
  ];
  
  const canPublish = stepsComplete[0] && stepsComplete[1] && stepsComplete[2] && stepsComplete[3] && !stepsComplete[4];
  const isConsultation = project?.type === 'consultation';
  const isPublished = project?.status === 'published';
  const doneCount = stepsComplete.filter(Boolean).length;
  
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showLanguageSelector && !event.target.closest('.language-selector')) {
        setShowLanguageSelector(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [showLanguageSelector]);
  
  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white flex items-center justify-center">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 text-center shadow-sm border border-white/40">
            <Loader2 size={40} className="animate-spin text-[#455A44] mx-auto" />
            <p className="text-sm text-slate-500 mt-4 font-medium">{t.loading}</p>
          </div>
        </div>
      </Layout>
    );
  }
  
  if (!project) {
    return (
      <Layout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white flex items-center justify-center">
          <div className="bg-red-50 rounded-2xl p-8 text-center">
            <AlertCircle size={40} className="text-red-500 mx-auto mb-3" />
            <p className="text-slate-600">{t.projectNotFound}</p>
            <button onClick={() => navigate('/admin/projects')} className="mt-4 px-4 py-2 bg-[#455A44] text-white rounded-lg">
              {t.backToProjects}
            </button>
          </div>
        </div>
      </Layout>
    );
  }
  
  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
        {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
        
        {/* Header - Glass */}
        <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/60">
          <div className="max-w-[1400px] mx-auto px-7 h-14 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => navigate('/admin/projects')} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">
                <ArrowLeft size={16} /> {t.back}
              </button>
              <div className="w-px h-7 bg-slate-200" />
              <div>
                <h1 className="text-base font-bold text-slate-800">{project.projectName}</h1>
                <div className="flex gap-2 mt-0.5">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-semibold bg-slate-100 text-slate-600">
                    {isConsultation ? t.consultation : t.bonCommande}
                  </span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-semibold ${
                    isPublished 
                      ? 'bg-[#EAF7E9] text-[#455A44]' 
                      : 'bg-amber-100 text-amber-700'
                  }`}>
                    {isPublished ? t.active : t.draft}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Language Selector */}
              <div className="relative language-selector">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowLanguageSelector(!showLanguageSelector);
                  }}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium bg-white border border-gray-200 shadow-sm hover:bg-gray-50 transition-all"
                >
                  <Globe size={16} className="text-[#455A44]" />
                  {pageLanguage === 'fr' ? 'Français' : pageLanguage === 'ar' ? 'العربية' : 'English'}
                  <ChevronDown size={14} className={`transition-transform ${showLanguageSelector ? 'rotate-180' : ''}`} />
                </button>
                
                {showLanguageSelector && (
                  <div className="absolute right-0 mt-2 w-40 bg-white rounded-xl shadow-lg border border-gray-200 z-50 overflow-hidden">
                    <button
                      onClick={() => { setPageLanguage('fr'); setShowLanguageSelector(false); }}
                      className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2"
                    >
                      <span>🇫🇷</span> Français
                    </button>
                    <button
                      onClick={() => { setPageLanguage('ar'); setShowLanguageSelector(false); }}
                      className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2 border-t border-gray-100"
                    >
                      <span>🇸🇦</span> العربية
                    </button>
                    <button
                      onClick={() => { setPageLanguage('en'); setShowLanguageSelector(false); }}
                      className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2 border-t border-gray-100"
                    >
                      <span>🇬🇧</span> English
                    </button>
                  </div>
                )}
              </div>
              
              {/* Cahier de Charges Button */}
              {isConsultation && stepsComplete[3] && (
                <button 
                  onClick={() => handleDownloadCahierCharges(pageLanguage)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-[#e0f9de] text-[#455A44] border border-[#455A44] shadow-sm hover:bg-[#b4d1b3] transition-all"
                >
                  <FileText size={14} />
                  {t.cahierCharges}
                </button>
              )}
              
              {isConsultation && !isPublished && canPublish && (
                <button onClick={() => setShowPublishModal(true)} className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold bg-[#455A44] text-white shadow-sm hover:bg-[#3a4d39] hover:-translate-y-px transition-all">
                  <Send size={14} /> {t.publishConsultation}
                </button>
              )}
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="max-w-[1400px] mx-auto px-7 py-7 flex flex-col gap-6">
          
          {/* Stats Grid */}
          <div className="grid grid-cols-4 gap-5 animate-fadeInUp">
            <StatCard icon={DollarSign} label={t.totalBudget} value={fmtMoney(totalBudget)} color="green" />
            <StatCard icon={Layers} label={t.activeLots} value={totalLots} color="blue" />
            <StatCard icon={Package} label={t.totalItems} value={totalItems} color="amber" />
            <StatCard icon={Target} label={t.progress} value={`${doneCount}/5`} color="slate" />
          </div>
          
          {/* Step Tracker */}
          {isConsultation && (
            <div className="animate-fadeInUp" style={{ animationDelay: '0.05s' }}>
              <StepTracker stepsComplete={stepsComplete} t={t} />
            </div>
          )}
          
          {/* Step 2 - Lots & Items */}
          <div className="animate-fadeInUp bg-gradient-to-br from-slate-50 to-white rounded-xl shadow-sm border border-slate-200 overflow-hidden" style={{ animationDelay: '0.1s' }}>
            <div className="bg-gradient-to-r from-[#EAF7E9] to-white border-b border-slate-200 px-5 py-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#EAF7E9] flex items-center justify-center">
                <Layers size={16} className="text-[#455A44]" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-bold text-[#455A44] tracking-wider">{t.step2Label}</span>
                  <h3 className="text-sm font-bold text-slate-700">{t.technicalSpecs}</h3>
                </div>
                <p className="text-[10px] text-slate-500 mt-0.5">{t.step2Desc}</p>
              </div>
              {stepsComplete[1] && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EAF7E9] text-[#455A44] text-[10px] font-semibold border border-[#455A44]/20">
                  <CheckCircle size={9} /> {t.completed || 'Completed'}
                </span>
              )}
            </div>
            <div className="p-6">
              <LotsItemsTable lots={lots} t={t} />
              {!stepsComplete[1] && (
                <div className="mt-4 p-3 bg-amber-50/50 rounded-xl border border-amber-200 flex items-center gap-2.5 text-amber-600 text-xs">
                  <Clock size={14} /> {t.awaitingTechnical}
                </div>
              )}
            </div>
          </div>
          
          {/* Step 3 & Step 4 - Two Column Layout */}
          <div className="grid grid-cols-2 gap-6 animate-fadeInUp" style={{ animationDelay: '0.15s' }}>
            <TechnicalDocsPanel technicalDocs={project.technicalDocs} t={t} />
            <LegalAspectsSection 
              legalInfo={project.adminInfo} 
              onSave={handleSaveLegalAspects} 
              isStep2Complete={stepsComplete[1]} 
              projectId={id}
              t={t}
            />
          </div>
          
          {/* Readiness Check with Publish Button */}
          {isConsultation && !isPublished && (
            <div className="animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
              <ReadinessCheck stepsComplete={stepsComplete} canPublish={canPublish} onPublish={() => setShowPublishModal(true)} t={t} />
            </div>
          )}
          
          {/* Publication Details - Show after publish */}
          {isConsultation && isPublished && (
            <div className="animate-fadeInUp" style={{ animationDelay: '0.25s' }}>
              <PublicationDetails project={project} onRefresh={fetchProject} t={t} />
            </div>
          )}
        </div>
        
        <PublishConsultationModal 
          isOpen={showPublishModal} 
          onClose={() => setShowPublishModal(false)} 
          onSubmit={handlePublish} 
          project={project} 
        />
      </div>
    </Layout>
  );
}