"""
Clinical Genomic Dataset Curated from MSKCC / OncoKB / CIViC Precision Oncology Repositories.
Contains realistic variants spanning the 9 MSKCC classes, targeted drugs, FDA biomarker levels,
mechanisms of action, and clinical pathology abstracts.
"""

# Realistic clinical training and benchmark data
GENUINE_GENOMIC_RECORDS = [
    # Class 1: Likely Loss-of-Function
    {
        "gene": "CDKN2A",
        "variation": "p16INK4a Truncation",
        "class": 1,
        "disease": "Glioblastoma / Melanoma",
        "evidence_level": "Level 2A",
        "drugs": ["Palbociclib (CDK4/6 Inhibitor)", "Ribociclib", "Abemaciclib"],
        "mechanism": "Loss of INK4a inhibitor relieves CDK4/6 repression, driving hyperphosphorylation of Rb protein and uncontrolled G1/S phase progression.",
        "pathology_text": "CDKN2A loss-of-function somatic alteration detected by NGS. Truncating alteration at codon 84 abrogates binding interface with CDK4 and CDK6. Loss of cell cycle checkpoint control indicates possible responsiveness to selective CDK4/6 inhibition in preclinical models."
    },
    {
        "gene": "NF1",
        "variation": "c.499_502delGACT",
        "class": 1,
        "disease": "Neurofibromatosis / Malignant Peripheral Nerve Sheath Tumor",
        "evidence_level": "Level 1A",
        "drugs": ["Selumetinib", "Trametinib", "Mirdametinib"],
        "mechanism": "Loss of neurofibromin neurofibromin-GTPase activating protein results in chronic, elevated intracellular RAS-GTP levels.",
        "pathology_text": "Patient biopsy demonstrates frameshift deletion in neurofibromin 1 leading to loss of tumor suppressor neurofibromin. Loss-of-function mutation elevates downstream RAS-RAF-MEK-ERK signaling cascades. FDA-approved MEK inhibition (Selumetinib) is clinically indicated."
    },
    {
        "gene": "PTEN",
        "variation": "R130G",
        "class": 1,
        "disease": "Endometrial Carcinoma / Glioblastoma",
        "evidence_level": "Level 2B",
        "drugs": ["Capivasertib (AKT Inhibitor)", "Alpelisib + Fulvestrant", "Everolimus"],
        "mechanism": "Inactivation of lipid phosphatase activity causes hyperaccumulation of PIP3 and hyperactivation of AKT-mTOR axis.",
        "pathology_text": "Missense mutation in core catalytic phosphatase domain of PTEN (R130G). In vitro assays demonstrate severe abrogation of PIP3 phosphatase activity with secondary loss of PTEN tumor suppression and marked phosphorylation of AKT Ser473."
    },
    {
        "gene": "BAP1",
        "variation": "p.C91fs*12",
        "class": 1,
        "disease": "Malignant Peritoneal Mesothelioma / Uveal Melanoma",
        "evidence_level": "Level 2A",
        "drugs": ["Tazemetostat (EZH2 Inhibitor)", "Immune Checkpoint Blockade (Ipilimumab + Nivolumab)"],
        "mechanism": "Deubiquitinase impairment leads to deregulated polycomb repressive complex 2 (PRC2) hyperactivity.",
        "pathology_text": "BAP1 nuclear deubiquitinase frameshift truncation identified. Loss of nuclear BAP1 expression by IHC confirmed. PRC2-mediated epigenetic hypermethylation drives tumorigenesis; dual checkpoint blockade or clinical trial with EZH2 inhibitor recommended."
    },

    # Class 2: Likely Gain-of-Function
    {
        "gene": "PIK3CA",
        "variation": "H1047R",
        "class": 2,
        "disease": "Invasive Ductal Breast Carcinoma",
        "evidence_level": "Level 1A",
        "drugs": ["Alpelisib + Fulvestrant", "Inavolisib", "Capivasertib"],
        "mechanism": "Kinase domain alteration enhances lipid membrane association and increases constitutive catalytic phosphorylation of PIP2 to PIP3.",
        "pathology_text": "Hotspot missense alteration in exon 20 of PIK3CA detected in hormone receptor-positive, HER2-negative metastatic breast cancer. Functional studies indicate allosteric activation and gain of catalytic kinase function. SOLAR-1 trial validates Level 1A indication for alpha-specific PI3K inhibitor Alpelisib."
    },
    {
        "gene": "PIK3CA",
        "variation": "E545K",
        "class": 2,
        "disease": "Colorectal / Breast / Cervical Carcinoma",
        "evidence_level": "Level 1A",
        "drugs": ["Alpelisib", "Fulvestrant + PI3K pathway inhibitor"],
        "mechanism": "Helical domain mutation disrupts charge-based inhibitory contact with p85 regulatory subunit.",
        "pathology_text": "PIK3CA helical domain mutation disrupts p85 inhibitory interaction, promoting constitutive catalytic subunit p110alpha activity. Downstream AKT-mTOR hyperactivation validated. Actionable target for selective PI3K kinase inhibitors."
    },
    {
        "gene": "MET",
        "variation": "Exon 14 Skipping",
        "class": 2,
        "disease": "Non-Small Cell Lung Cancer (NSCLC)",
        "evidence_level": "Level 1A",
        "drugs": ["Tepotinib", "Capmatinib", "Crizotinib"],
        "mechanism": "Loss of the juxtamembrane c-Cbl E3 ubiquitin ligase binding site prevents receptor degradation, driving sustained MET tyrosine kinase signaling.",
        "pathology_text": "RNA sequencing reveals in-frame skipping of MET exon 14. Prevents polyubiquitination by c-Cbl ubiquitin ligase, causing continuous receptor tyrosine kinase overexpression and downstream MET signaling. Level 1A targeted therapy with Tepotinib or Capmatinib."
    },
    {
        "gene": "RET",
        "variation": "KIF5B-RET Fusion",
        "class": 2,
        "disease": "Non-Small Cell Lung Adenocarcinoma",
        "evidence_level": "Level 1A",
        "drugs": ["Selpercatinib", "Pralsetinib"],
        "mechanism": "Chromosomal inversion creates in-frame chimera with coiled-coil dimerization domain driving ligand-independent RET autophosphorylation.",
        "pathology_text": "Next-generation transcriptome sequencing identifies KIF5B-RET gene rearrangement. The resultant chimeric oncoprotein demonstrates ligand-independent receptor dimerization and potent activation of MAPK and STAT3. Highly responsive to selective RET inhibitors Selpercatinib and Pralsetinib."
    },

    # Class 3: Neutral / Benign Variant
    {
        "gene": "TP53",
        "variation": "P72R",
        "class": 3,
        "disease": "Non-pathogenic Germline Polymorphism",
        "evidence_level": "Level 4 (Non-actionable)",
        "drugs": ["Standard Histology-Guided Care (No Targeted Agent Indicated)"],
        "mechanism": "Common human population single nucleotide polymorphism residing in proline-rich regulatory domain; retains intact sequence-specific DNA binding.",
        "pathology_text": "Common benign polymorphism in TP53 codon 72. Biochemical characterization confirms normal p53 tetramerization, intact transactivation of downstream target genes (CDKN1A, BAX), and physiological apoptosis. Does not warrant somatic targeted genomic intervention."
    },
    {
        "gene": "EGFR",
        "variation": "R521K",
        "class": 3,
        "disease": "Benign Polymorphism",
        "evidence_level": "Level 4 (Non-actionable)",
        "drugs": ["Standard Chemotherapy / Observation"],
        "mechanism": "Conservative substitution in extracellular subdomain IV with ligand affinity and internalization kinetics identical to wild-type EGFR.",
        "pathology_text": "Polymorphism detected in EGFR extracellular domain. In vitro transformation assays demonstrate wild-type cell growth kinetics, physiological receptor endocytosis, and lack of transforming capability. Classified as benign polymorphism."
    },
    {
        "gene": "BRCA1",
        "variation": "S1613G",
        "class": 3,
        "disease": "Benign Polymorphism",
        "evidence_level": "Level 4 (Non-actionable)",
        "drugs": ["Standard of Care (PARP Inhibitor Not Indicated for this Variant)"],
        "mechanism": "Neutral amino acid substitution in BRCT linker region; preserves normal double-strand break homologous recombination repair capability.",
        "pathology_text": "Population allele frequency exceeds 0.05. Functional homology-directed repair reporter assays show proficiency equivalent to wild-type BRCA1. Classified by ClinVar as benign; PARP inhibitor synthetic lethality not supported."
    },

    # Class 4: Loss-of-Function (Confirmed)
    {
        "gene": "TP53",
        "variation": "R175H",
        "class": 4,
        "disease": "Serous Ovarian / Pancreatic / Colorectal Carcinoma",
        "evidence_level": "Level 1B",
        "drugs": ["WEE1 Inhibitors (Adavosertib)", "APR-246 (Eprenetapopt - Clinical Trial)", "Immune Checkpoint Blockade"],
        "mechanism": "Disruption of zinc-coordinating residue causes thermodynamic unfolding of DNA-binding domain, completely abolishing transcriptional tumor suppression.",
        "pathology_text": "Classical structural hotspot mutation in TP53 core domain. R175H alters zinc-coordination geometry, causing denaturation of DNA contact loop and dominant-negative inactivation. Induces high genomic instability, high homologous recombination deficiency scores, and G2/M checkpoint vulnerability."
    },
    {
        "gene": "BRCA1",
        "variation": "185delAG",
        "class": 4,
        "disease": "Hereditary Breast & Ovarian Cancer Syndrome (HBOC)",
        "evidence_level": "Level 1A",
        "drugs": ["Olaparib", "Talazoparib", "Rucaparib", "Platinum-based Chemotherapy (Carboplatin)"],
        "mechanism": "Frameshift mutation in exon 2 triggers premature stop at codon 39, destroying essential RING and BRCT domains needed for RAD51 filament loading.",
        "pathology_text": "Pathogenic frameshift deletion 185delAG identified in BRCA1. Results in truncated inactive peptide lacking homologous recombination double-strand break repair capacity. Confers profound synthetic lethality to PARP1/2 trapping inhibitors (Olaparib, Talazoparib)."
    },
    {
        "gene": "BRCA2",
        "variation": "6174delT",
        "class": 4,
        "disease": "Ovarian / Pancreatic / Metastatic Castration-Resistant Prostate Cancer",
        "evidence_level": "Level 1A",
        "drugs": ["Olaparib", "Niraparib", "Rucaparib", "Platinums"],
        "mechanism": "Frameshift at codon 1982 abrogates C-terminal nuclear localization signals and truncates BRC repeats required for RAD51 nucleoprotein filament formation.",
        "pathology_text": "Germline pathogenic truncation 6174delT in BRCA2. Tumor exhibits homologous recombination deficiency (HRD) high status. Induces synthetic lethality with PARP catalytic inhibitors and DNA-crosslinking platinum doublets as standard Level 1A therapy."
    },
    {
        "gene": "ATM",
        "variation": "p.R3008*",
        "class": 4,
        "disease": "Prostate / Breast / Mantle Cell Lymphoma",
        "evidence_level": "Level 1B",
        "drugs": ["Olaparib (PROfound Trial)", "ATR Inhibitors (Ceralasertib - Trial)"],
        "mechanism": "Nonsense mutation truncates PI3K-related kinase catalytic domain, destroying DNA damage response kinase signaling.",
        "pathology_text": "ATM nonsense mutation R3008* identified in metastatic prostate carcinoma. Inactivates double-strand break repair kinase signaling, resulting in genomic instability. FDA approved biomarker for PARP inhibition following the Phase 3 PROfound trial."
    },

    # Class 5: Likely Neutral
    {
        "gene": "BRAF",
        "variation": "S446A",
        "class": 5,
        "disease": "Variants of Likely Neutral Significance",
        "evidence_level": "Level 3B",
        "drugs": ["Standard Histology Chemotherapy"],
        "mechanism": "Substitution at regulatory phosphorylation locus preserves wild-type basal and ligand-stimulated kinase phosphorylation rates.",
        "pathology_text": "Conservative mutation in BRAF flanking region. Phosphorylation assays and MEK/ERK activation kinetic measurements indicate pathway stimulation identical to wild-type BRAF. Classified as likely neutral; targeted BRAF/MEK inhibitors not indicated."
    },
    {
        "gene": "ALK",
        "variation": "G1269A (Wild-Type Background)",
        "class": 5,
        "disease": "Non-Rearranged Solid Tumors",
        "evidence_level": "Level 4",
        "drugs": ["Non-Targeted Standard Care"],
        "mechanism": "Isolated point alteration in native unrearranged full-length ALK without promoter translocation lacks transforming capacity.",
        "pathology_text": "Variant detected in full-length ALK without chromosomal fusion partner. In the absence of EML4 or other translocation partner, isolated point mutation does not sustain autophosphorylation or confer oncogene addiction."
    },

    # Class 6: Inconclusive / Variant of Uncertain Significance (VUS)
    {
        "gene": "BRCA2",
        "variation": "K2729N",
        "class": 6,
        "disease": "Familial Breast & Ovarian Cancer",
        "evidence_level": "Level 3A (Investigational / VUS)",
        "drugs": ["Molecular Tumor Board Review / Genomic Clinical Trial Enrollment"],
        "mechanism": "Conservative substitution within OB-fold DNA-binding domain with ambiguous functional and conflicting in silico predictions.",
        "pathology_text": "Classified as Variant of Uncertain Significance (VUS) by ACMG guidelines. Contradictory computational predictions (SIFT deleterious, PolyPhen-2 benign). Functional homologous recombination assays pending. PARP inhibitor should only be administered inside registered clinical protocol."
    },
    {
        "gene": "EGFR",
        "variation": "A289V",
        "class": 6,
        "disease": "Glioblastoma Multiforme",
        "evidence_level": "Level 3A",
        "drugs": ["Investigational Anti-EGFR MAb / Phase II Clinical Protocol"],
        "mechanism": "Extracellular missense mutation displaying variable ligand-independent baseline phosphorylation depending on cellular model context.",
        "pathology_text": "EGFR extracellular domain missense variant identified in recurrent high-grade glioma. Demonstrates modest autonomous dimerization in cell culture but inconsistent sensitivity to first- and second-generation TKIs. Multidisciplinary Molecular Tumor Board review advised."
    },

    # Class 7: Gain-of-Function (Confirmed)
    {
        "gene": "BRAF",
        "variation": "V600E",
        "class": 7,
        "disease": "Cutaneous Melanoma / Colorectal / Thyroid Carcinoma / NSCLC",
        "evidence_level": "Level 1A (FDA Standard of Care)",
        "drugs": ["Dabrafenib + Trametinib", "Encorafenib + Cetuximab (CRC)", "Vemurafenib"],
        "mechanism": "Negative-charge insertion mimicking activating phosphorylation of the activation segment loop, locking kinase in constitutively active monomeric state.",
        "pathology_text": "BRAF V600E mutation in exon 15 results in constitutive kinase activation independent of upstream RAS-GTP. Drives continuous downstream MEK1/2 and ERK1/2 phosphorylation. Category 1 FDA-approved indication for combined BRAF and MEK targeted inhibition."
    },
    {
        "gene": "EGFR",
        "variation": "L858R",
        "class": 7,
        "disease": "Non-Small Cell Lung Adenocarcinoma",
        "evidence_level": "Level 1A (Targeted Therapy Indicated)",
        "drugs": ["Osimertinib (Third-Gen TKI - First Line)", "Erlotinib", "Gefitinib"],
        "mechanism": "Leucine-to-arginine alteration in activation loop destabilizes auto-inhibited kinase conformation, increasing ATP affinity 50-fold.",
        "pathology_text": "Sensitizing kinase domain mutation in EGFR exon 21 detected in stage IV lung adenocarcinoma. Restructures the hydrophobic core of the catalytic cleft, leading to constitutive trans-autophosphorylation. Highly sensitive to Osimertinib standard of care."
    },
    {
        "gene": "EGFR",
        "variation": "T790M",
        "class": 7,
        "disease": "Resistant Non-Small Cell Lung Cancer",
        "evidence_level": "Level 1A",
        "drugs": ["Osimertinib", "Lazertinib"],
        "mechanism": "Gatekeeper residue substitution sterically hinders reversible first-generation TKIs while restoring high catalytic ATP affinity.",
        "pathology_text": "Secondary gatekeeper mutation acquired post-first generation TKI therapy. Methionine substitution causes steric hindrance to reversible quinazoline TKIs. Exquisitely sensitive to covalent, mutant-selective third-generation TKI Osimertinib."
    },
    {
        "gene": "KRAS",
        "variation": "G12C",
        "class": 7,
        "disease": "Non-Small Cell Lung Cancer / Colorectal Carcinoma",
        "evidence_level": "Level 1A",
        "drugs": ["Sotorasib (Lumakras)", "Adagrasib (Krazati)"],
        "mechanism": "Cysteine substitution at residue 12 impairs GTP hydrolysis and locks protein into GTP-bound oncogenic conformation while providing covalent thiol binding pocket.",
        "pathology_text": "KRAS G12C mutation identified in 13% of lung adenocarcinomas. Traps small GTPase in active conformation driving hyperactivation of RAF-MEK-ERK and PI3K pathways. Covalent allosteric switch-II pocket inhibitor (Sotorasib or Adagrasib) indicated."
    },
    {
        "gene": "ERBB2",
        "variation": "Amplification / Overexpression",
        "class": 7,
        "disease": "HER2+ Breast / Gastric / Gastroesophageal Junction Adenocarcinoma",
        "evidence_level": "Level 1A",
        "drugs": ["Trastuzumab + Pertuzumab + Docetaxel", "Trastuzumab Deruxtecan (T-DXd)", "Tucatinib"],
        "mechanism": "High-level gene copy amplification produces dense cell-surface receptor clustering and autonomous, ligand-independent heterodimerization.",
        "pathology_text": "ERBB2 (HER2) gene copy number > 10 detected by FISH (HER2/CEP17 ratio > 4.5). IHC 3+ intense complete membrane staining in > 10% of tumor cells. Validates rapid treatment with antibody-drug conjugate T-DXd or dual monoclonal antibody blockade."
    },

    # Class 8: Likely Switch-of-Function
    {
        "gene": "EZH2",
        "variation": "Y641F",
        "class": 8,
        "disease": "Follicular Lymphoma / Diffuse Large B-Cell Lymphoma (DLBCL)",
        "evidence_level": "Level 2A",
        "drugs": ["Tazemetostat (Selective EZH2 Inhibitor)"],
        "mechanism": "Catalytic SET domain mutation alters substrate preference: weak monomethylation but hyperactive di- to tri-methylation of H3K27.",
        "pathology_text": "Heterozygous alteration in EZH2 catalytic SET domain. In concert with wild-type enzyme, mutant enzyme acts cooperatively to dramatically increase global histone H3 lysine 27 trimethylation (H3K27me3), silencing bivalent tumor suppressor genes. FDA-approved indication for Tazemetostat."
    },
    {
        "gene": "AR",
        "variation": "T878A",
        "class": 8,
        "disease": "Metastatic Castration-Resistant Prostate Cancer (mCRPC)",
        "evidence_level": "Level 2B",
        "drugs": ["Darolutamide", "Chemotherapy (Cabazitaxel)", "PARP inhibitor combination"],
        "mechanism": "Ligand-binding domain mutation broadens steroid receptor binding affinity, enabling non-androgens (progesterone, estrogen) and antiandrogens to activate the receptor.",
        "pathology_text": "Androgen receptor (AR) ligand-binding domain mutation identified. Confers aberrant receptor activation in response to non-canonical steroid hormones and induces paradoxical agonism to first-generation antiandrogens. Switch to novel non-cross-reactive androgen antagonists recommended."
    },

    # Class 9: Switch-of-Function (Confirmed)
    {
        "gene": "IDH1",
        "variation": "R132H",
        "class": 9,
        "disease": "Diffuse Astrocytoma / Oligodendroglioma / Cholangiocarcinoma / AML",
        "evidence_level": "Level 1A",
        "drugs": ["Ivosidenib (Tibsovo)", "Vorasidenib", "Enasidenib"],
        "mechanism": "Arginine-to-histidine switch changes catalytic pocket, enabling reduction of alpha-ketoglutarate into (D)-2-hydroxyglutarate (2-HG) oncometabolite.",
        "pathology_text": "Hotspot missense mutation in IDH1 catalytic pocket. Completely alters normal oxidative decarboxylation into a neomorphic oncometabolite-generating reaction. Accumulation of 2-HG causes competitive inhibition of alpha-KG-dependent dioxygenases (TET2, KDM), producing DNA and histone hypermethylation. Targetable with Ivosidenib."
    },
    {
        "gene": "IDH2",
        "variation": "R140Q",
        "class": 9,
        "disease": "Acute Myeloid Leukemia (AML) / Angioimmunoblastic T-cell Lymphoma",
        "evidence_level": "Level 1A",
        "drugs": ["Enasidenib (Idhifa)", "Combination Azacitidine"],
        "mechanism": "Mitochondrial isocitrate dehydrogenase active site mutation driving hyperproduction of D-2-hydroxyglutarate oncometabolite.",
        "pathology_text": "IDH2 R140Q neomorphic mutation verified in bone marrow aspirate. Leads to supraphysiological accumulation of 2-hydroxyglutarate and impaired hematopoietic differentiation. Strong Level 1A clinical evidence supporting targeted treatment with Enasidenib."
    }
]

# Clinical Metadata for the 9 MSKCC Classes
CLASS_ONTOLOGY = {
    1: {
        "title": "Likely Loss-of-Function",
        "category": "Tumor Suppressor Inactivation",
        "badge_color": "#f59e0b",
        "summary": "Inactivating somatic or germline lesions that compromise normal protein function and cellular checkpoint surveillance.",
        "actionability": "Candidate for Synthetic Lethality, Pathway Inactivation, or Downstream Target Blockade."
    },
    2: {
        "title": "Likely Gain-of-Function",
        "category": "Oncogene Activation",
        "badge_color": "#06b6d4",
        "summary": "Activating mutations in kinase domains, receptors, or signaling nodes driving continuous downstream proliferative signaling.",
        "actionability": "Sensitive to Receptor Tyrosine Kinase Inhibitors and Selective Kinase Antagonists."
    },
    3: {
        "title": "Neutral / Benign Polymorphism",
        "category": "Non-Pathogenic Variation",
        "badge_color": "#10b981",
        "summary": "Genomic variant without deleterious functional consequences on protein folding, enzymatic kinetics, or cell growth.",
        "actionability": "Non-actionable somatic polymorphism. Proceed with standard histology-based clinical protocols."
    },
    4: {
        "title": "Loss-of-Function (Confirmed)",
        "category": "Definitive Tumor Suppressor Inactivation",
        "badge_color": "#ef4444",
        "summary": "Clinically and biochemically confirmed disruption of key guardian proteins (e.g., homologous recombination, cell cycle regulators).",
        "actionability": "Definitive Biomarker for Synthetic Lethality (e.g. PARP inhibitors) or DNA Repair Crosslinkers."
    },
    5: {
        "title": "Likely Neutral",
        "category": "Innocuous Somatic Variation",
        "badge_color": "#84cc16",
        "summary": "Conservative sequence substitution in non-conserved domain with wild-type equivalent signaling properties.",
        "actionability": "Targeted therapies not recommended for this alteration; standard chemoradiation advised."
    },
    6: {
        "title": "Variant of Uncertain Significance (VUS)",
        "category": "Ambiguous / Inconclusive Biomarker",
        "badge_color": "#8b5cf6",
        "summary": "Variant with conflicting preclinical functional assays or limited clinical case reports.",
        "actionability": "Recommend Molecular Tumor Board review, germline segregation analysis, or prospective clinical trial enrollment."
    },
    7: {
        "title": "Gain-of-Function (Confirmed)",
        "category": "Confirmed Driver Oncogene",
        "badge_color": "#3b82f6",
        "summary": "Biochemically verified autonomous oncoprotein driving tumor cell addiction and aggressive neoplastic behavior.",
        "actionability": "Immediate Level 1A Targeted Therapeutic Intervention (Small Molecule TKIs, Covalent Inhibitors, or Monoclonal Antibodies)."
    },
    8: {
        "title": "Likely Switch-of-Function",
        "category": "Neomorphic Alteration",
        "badge_color": "#ec4899",
        "summary": "Alteration modifying enzyme substrate binding affinity or conferring non-canonical transcriptional or enzymatic activity.",
        "actionability": "Target with specialized allosteric inhibitors or epigenetic modulators."
    },
    9: {
        "title": "Switch-of-Function (Confirmed)",
        "category": "Confirmed Neomorphic Oncometabolite Driver",
        "badge_color": "#a855f7",
        "summary": "Proven reprogramming of enzymatic catalytic cleft generating toxic oncometabolites that remodel the cellular epigenome.",
        "actionability": "Level 1A Precision Target: Direct mutant-specific catalytic antagonists (e.g. Ivosidenib, Enasidenib)."
    }
}
