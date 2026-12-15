import type { CaseStudy, CaseStage, CaseImage } from './caseStudies';

// Local editorial previews only. Images are existing Atlas assets, unrelated to the fictional patients.
function plate(file: string, width: number, height: number, alt: string, caption: string,
  source: string, photographer?: string): CaseImage {
  return {
    src: '/visual-atlas/photos/' + file + '.jpg', width, height, alt, caption,
    credit: photographer ? 'CDC / PHIL · ' + photographer : photographer === '' ? 'CDC / PHIL' : 'CDC / DPDx',
    license: 'Public domain (U.S. federal government work)',
    sourceUrl: photographer !== undefined ? 'https://phil.cdc.gov/Details.aspx?pid=' + source
      : 'https://www.cdc.gov/dpdx/' + source + '/index.html'
  };
}

type Option = [string, string];
function step(id: string, stageLabel: string, findings: string[], image: CaseImage | undefined,
  question: string, options: [Option, Option, Option], teachingPoint: string): CaseStage {
  return {
    id, stageLabel, findings, image, question, teachingPoint,
    choices: options.map(([label, feedback], index) => ({
      id: String(index + 1), label, feedback, correct: index === 0
    }))
  };
}

const relatedLinks = [{ label: 'Explore the Visual Atlas', path: '/visuals' }];

export const pilotCases: CaseStudy[] = [
  {
    id: 'pilot-head-lice', title: 'A speck that stayed put', area: 'analytic-parasitology',
    difficulty: 'beginner', specimen: 'Hair shaft',
    presentation: 'An eight-year-old has an itchy scalp. A parent noticed a tiny speck near the hairline that stayed in place after brushing. You have three teaching photographs to explain the finding.',
    stages: [
      step('shaft', 'The first photograph', ['Follow the dark strand from left to right.'],
        plate('parasitology/pediculus-nit-hatching-cdc-dpdx', 400, 300,
          'An oval shell attached along a hair with a small form emerging at one end.', 'Plate A · Hair shaft', 'pediculosis'),
        'Which observation most strongly favors a nit over dandruff?',
        [['An oval casing attached along the shaft', 'The casing meets the hair along its lower edge.'],
         ['The color resembles the hair shaft', 'Lighting can change apparent color. Look at the attachment.'],
         ['It lies near the scalp', 'Loose flakes can also be found close to the scalp.']],
        'Look at where the object touches the hair before describing its shape.'),
      step('form', 'A second view', ['A separate reference photograph shows an adult.'],
        plate('parasitology/pediculus-humanus-adult-cdc-dpdx', 450, 300,
          'Elongated insect with three pairs of legs clustered near the head.', 'Plate B · Adult reference', 'pediculosis'),
        'Which description fits this adult?',
        [['Six legs and an elongated abdomen', 'Three pairs of legs sit ahead of the long abdomen.'],
         ['Eight legs around a rounded body', 'Look at the legs nearest the head and count the pairs.'],
         ['A smooth capsule without legs', 'That description fits an egg casing better than this view.']],
        'The adult has a distinct body outline and jointed legs.'),
      step('contrast', 'Comparison image', ['A second adult from the teaching archive is shown below.'],
        plate('parasitology/phthirus-pubis-female-cdc-dpdx', 343, 300,
          'Broad body with prominent claws on the rear legs.', 'Plate C · Comparison adult', 'pthiriasis'),
        'Which pairing best explains the two adult forms in B and C?',
        [['B is an elongated Pediculus louse. C is a broad crab louse.', 'The relative body width and prominent rear claws distinguish the crab louse.'],
         ['B is a crab louse. C is a head louse.', 'This reverses the two body shapes. Reopen the previous field to compare.'],
         ['Both show the same adult at different magnifications.', 'Magnification alone does not change the proportions of the limbs and abdomen.']],
        'Compare body proportions and claw size rather than absolute image size.')
    ],
    finalAnswer: 'Hatching nit and adult head louse, with a crab louse for comparison',
    reportingNote: 'Plate C is an independent archive example, not a second finding in this child.',
    takeaways: ['A nit adheres to the hair shaft.', 'Compare the adult outline and relative size of the claws.'], relatedLinks
  },
  {
    id: 'pilot-mite', title: 'Two views of an itchy rash', area: 'analytic-parasitology',
    difficulty: 'intermediate', specimen: 'Skin',
    presentation: 'A student reports itching around the wrists and between the fingers, worse at night. At a teaching conference, two unlabeled photographs are shown side by side. The presenter asks whether they show different types of arthropod.',
    stages: [
      step('outline', 'First impression', ['The dark strand across the top is outside the central subject.'],
        plate('parasitology/sarcoptes-mite-skin-scraping-cdc-dpdx', 300, 300,
          'A rounded central body with short projections along the edge.', 'Plate A · Skin microscopy', 'scabies'),
        'Which outline would you sketch?',
        [['A broad oval with short projections', 'The body is nearly round, with small limbs at its edge.'],
         ['A slender body with a long segmented abdomen', 'The central outline is broad rather than elongated.'],
         ['A long filament without limbs', 'That follows the strand at the top of the field.']],
        'Trace the central outline independently of background material.'),
      step('compare', 'Second field', ['A colleague suggests a follicle mite (Demodex).'],
        plate('parasitology/sarcoptes-mite-lactophenol-cdc-dpdx', 300, 300,
          'Rounded body with short limbs projecting to one side.', 'Plate B · Second field', 'scabies'),
        'What favors Sarcoptes over an adult Demodex mite?',
        [['A compact, rounded body', 'Adult Demodex has a long, narrow body. The rounded outline here fits Sarcoptes.'],
         ['The presence of jointed legs', 'Both are mites and have jointed legs.'],
         ['The absence of wings', 'Neither adult mite has wings.']],
        'Choose a feature that separates the alternatives.'),
      step('history', 'Clinical correlation', ['A second patient has a heavy mite burden with thick crusts but little itching.'], undefined,
        'Which interpretation best explains the change in presentation?',
        [['Crusted scabies can produce little itching despite numerous mites.', 'This variant may produce thick crusts and limited itching.'],
         ['The absence of intense itching excludes scabies.', 'Itching varies with the clinical form.'],
         ['The intensity of itching reliably estimates mite burden.', 'Symptoms and mite numbers need not rise together.']],
        'A typical presentation does not describe every clinical form.')
    ],
    finalAnswer: 'Sarcoptes scabiei · typical and crusted presentations',
    reportingNote: 'The comparison describes two patients, not progression in the first patient.',
    takeaways: ['Compare round and elongated mite profiles.', 'Itch severity alone cannot establish burden.'], relatedLinks
  },
  {
    id: 'pilot-urine-identity', title: 'A mismatch at specimen receipt',
    area: 'preanalytic-procedures', difficulty: 'beginner', specimen: 'Urine',
    presentation: 'An outpatient with dysuria provides a urine specimen for culture. At accessioning, the name on the cup matches the order, but the medical record numbers differ.',
    stages: [
      step('identity', 'Specimen receipt', ['Cup: Jordan Lee, MRN 47218', 'Order: Jordan Lee, MRN 47281'], undefined,
        'Which finding prevents acceptance of this specimen as labeled?',
        [['The two records disagree on patient identity.', 'The same name cannot resolve conflicting medical record numbers.'],
         ['The order lacks a preliminary urinalysis.', 'A urinalysis would not establish whose specimen this is.'],
         ['The numbers suggest a harmless transcription error.', 'A transposition is possible, but its appearance cannot establish the correct identity.']],
        'A matching name alone does not resolve a conflicting identifier.'),
      step('callback', 'Call from the clinic', ['The patient is still in the clinic. The specimen can be replaced.', 'The collector offers to verify the number by phone.'], undefined,
        'Under a mandatory recollection policy for replaceable specimens with conflicting IDs, which action is appropriate?',
        [['Reject under policy and request a newly identified specimen.', 'The discrepancy meets the stated rejection criterion.'],
         ['Correct the cup label after the verbal confirmation.', 'A verbal assurance does not meet this laboratory’s recollection requirement.'],
         ['Accept the specimen and add a disclaimer to the report.', 'A disclaimer cannot resolve the identity conflict.']],
        'Apply the stated acceptance policy to the original container.'),
      step('exception', 'A different specimen', ['The supervisor asks how the decision changes for a unique surgical biopsy.', 'This lab reserves exceptions for review by its designated pathologist.'], undefined,
        'What changes when another specimen cannot readily be obtained?',
        [['Escalate for documented exception review before deciding.', 'An authorized reviewer must assess the risk under this policy.'],
         ['Accept the biopsy automatically because it is unique.', 'The clinical value justifies review, not automatic acceptance.'],
         ['Apply the routine urine rejection decision without review.', 'The policy provides a separate route for irreplaceable material.']],
        'The identity concern remains even when the review pathway changes.')
    ],
    finalAnswer: 'Patient identification discrepancy',
    reportingNote: 'Follow the laboratory’s written acceptance and exception policies. The rules in this exercise are illustrative.',
    takeaways: ['Compare the identifiers on the primary container with the order.', 'Distinguish routine recollection from an authorized exception.'], relatedLinks
  },
  {
    id: 'pilot-wound-source', title: 'A foot ulcer with two different sources',
    area: 'preanalytic-procedures', difficulty: 'intermediate', specimen: 'Wound',
    presentation: 'A patient with a chronic heel ulcer is being evaluated for possible deep infection. Both identifiers match the order.',
    stages: [
      step('source', 'Source discrepancy', ['Order: deep tissue, left heel', 'Container: swab, left heel ulcer surface'], undefined,
        'What must be clarified before the specimen can be described as deep tissue?',
        [['The actual material and depth sampled', 'The heel is the same site, but a surface swab and deep tissue represent different material.'],
         ['Whether the ulcer has been present for several weeks', 'Duration does not establish which material was submitted.'],
         ['Whether the patient has received antibiotics', 'Treatment history may matter, but it cannot resolve a source discrepancy.']],
        'Anatomic site, depth and specimen type convey different information.'),
      step('representative', 'Collector clarification', ['The collector confirms only the ulcer surface was swabbed.', 'The clinician’s question concerns deeper tissue.'], undefined,
        'Why might the surface specimen be misleading for this clinical question?',
        [['It may reflect surface colonization rather than the deeper process.', 'The surface and deeper tissue can have different microbial populations.'],
         ['A surface specimen should be interpreted as a normally sterile site.', 'An exposed ulcer surface is not equivalent to a sterile site.'],
         ['A matching anatomic location establishes that both samples are equivalent.', 'The same heel can contain clinically distinct sampling sites.']],
        'A specimen can belong to the correct patient yet poorly represent the process of interest.'),
      step('communication', 'Clinical handoff', ['No deep tissue was submitted. The team asks whether the surface result will answer the original question.'], undefined,
        'Which response best communicates the limitation?',
        [['Only the surface was sampled. This specimen alone cannot establish deep involvement.', 'The statement preserves the confirmed source and the limits of inference.'],
         ['A negative surface result would exclude deeper involvement.', 'A surface sample cannot exclude a process at a different depth.'],
         ['Any surface finding would confirm the cause of the deeper process.', 'A surface finding does not prove causation in deeper tissue.']],
        'Keep the verified source explicit when discussing what a result can establish.')
    ],
    finalAnswer: 'The confirmed specimen is a surface swab, not deep tissue.',
    reportingNote: 'Resolve the order discrepancy under local policy and communicate the sampling limitation to the clinical team.',
    takeaways: ['Patient identity and specimen source are separate checks.', 'The clinical question determines whether a specimen is representative.'], relatedLinks
  },
  {
    id: 'pilot-hbv', title: 'Two positive antibody reports', area: 'analytic-virology',
    difficulty: 'intermediate', specimen: 'Serum',
    presentation: 'Two students submit hepatitis B reports for clinical rotations. Both have positive surface antibody results. A classmate says this proves they both had hepatitis B.',
    stages: [
      step('markers', 'Student A', ['HBsAg negative', 'Total anti-HBc negative', 'Anti-HBs positive', 'Completed vaccine series documented'], undefined,
        'Which interpretation best fits student A?',
        [['Immunity following vaccination', 'Surface antibody is present without core antibody, and vaccination is documented.'],
         ['Resolved natural infection', 'After natural infection, total core antibody is generally detectable.'],
         ['Current chronic infection', 'The report lacks detectable surface antigen and does not establish persistent infection.']],
        'Distinguish surface antigen from antibody to surface antigen.'),
      step('compare', 'Student B', ['HBsAg negative', 'Total anti-HBc positive', 'Anti-HBs positive'], undefined,
        'Which result distinguishes this pattern from immunity due to vaccination alone?',
        [['Positive total anti-HBc', 'Core antibody suggests prior exposure to the virus. Vaccination alone does not produce it.'],
         ['Negative HBsAg', 'Both reports have negative surface antigen.'],
         ['Positive anti-HBs', 'Surface antibody can be present in either pattern.']],
        'Read the three markers together.'),
      step('synthesis', 'Clinical interpretation', ['Student B asks whether the report establishes when the infection occurred.'], undefined,
        'Which conclusion is supported?',
        [['The pattern fits resolved infection, but does not date it.', 'The combination supports past infection without establishing a date.'],
         ['Total anti-HBc proves infection within six months.', 'Total antibody does not distinguish recent from remote exposure.'],
         ['Anti-HBs confirms vaccination as the sole source of immunity.', 'That would leave the core antibody unexplained.']],
        'Total core antibody is not the same as an IgM-specific result.')
    ],
    finalAnswer: 'A fits vaccine immunity. B fits resolved infection.',
    reportingNote: 'Surface antibody alone does not distinguish these two histories.',
    takeaways: ['Compare total core antibody across the panels.', 'Avoid assigning a date from total antibody.'], relatedLinks: []
  },
  {
    id: 'pilot-correction', title: 'A result reversed after release', area: 'postanalytic-procedures',
    difficulty: 'intermediate', specimen: 'Final report',
    presentation: 'At a US hospital, a technologist confirms that a final microbiology report was transcribed as negative instead of positive. The ordering clinician has already viewed it.',
    stages: [
      step('notify', 'Reporting error', ['The ordering clinician and the covering physician are different people.', 'The covering physician is using the result.'], undefined,
        'Under US CLIA reporting requirements, who must be promptly notified?',
        [['Both the ordering clinician and the physician using the result', 'Both the authorized ordering person and the person using the result are relevant here.'],
         ['Only the clinician who placed the order', 'Another physician is already using the erroneous report.'],
         ['Only the physician currently covering the patient', 'Coverage does not remove the obligation to notify the ordering person.']],
        'Identify who ordered the test and who is relying on it.'),
      step('issue', 'After notification', ['Both clinicians have acknowledged the error verbally.'], undefined,
        'What reporting obligation remains?',
        [['Promptly issue the corrected report to both recipients.', 'The correction must also reach the recipients as a report.'],
         ['Record the calls and leave the final report unchanged.', 'A communication log does not correct the erroneous result.'],
         ['Wait for a clinician to request a revised copy.', 'Issuing the correction is not contingent on a request.']],
        'Notification and corrected reporting are separate obligations.'),
      step('retain', 'Record review', ['The corrected report has been issued.'], undefined,
        'Which versions must the laboratory retain?',
        [['Copies of both the original and corrected reports', 'Both versions must remain available.'],
         ['Only the corrected report and the call log', 'The log does not replace the original report.'],
         ['Only the original report and a note describing the change', 'The corrected report must also be retained.']],
        'An audit trail should preserve the report actually issued at each point.')
    ],
    finalAnswer: 'Prompt notification, corrected reports and retention of both versions',
    reportingNote: 'This exercise applies US CLIA §493.1291(k) to an error in a released result.',
    takeaways: ['Distinguish correction of an error from a routine update.', 'A verbal correction alone is insufficient.'], relatedLinks: []
  },
  {
    id: 'pilot-ppv', title: 'A positive screen in two clinics', area: 'postanalytic-procedures',
    difficulty: 'advanced', specimen: 'Screening study',
    presentation: 'A laboratory compares a screening assay against a reference classification. A clinician asks how often a positive screen is a true positive in each clinic.',
    stages: [
      step('ppv', 'Clinic A', ['Reference positive: 90 screen positive, 10 screen negative', 'Reference negative: 45 screen positive, 855 screen negative'], undefined,
        'What is the positive predictive value in clinic A?',
        [['66.7%', '90 of the 135 positive screens are true positives.'],
         ['90.0%', '90 out of 100 reference positives gives sensitivity.'],
         ['95.0%', '855 out of 900 reference negatives gives specificity.']],
        'For positive predictive value, start with all positive screens.'),
      step('compare', 'Clinic B', ['Reference positive: 18 screen positive, 2 screen negative', 'Reference negative: 49 screen positive, 931 screen negative'], undefined,
        'Which fraction answers the same question in clinic B?',
        [['18 / 67', '18 true positives plus 49 false positives make 67 positive screens.'],
         ['18 / 20', 'This uses the reference-positive group as the denominator.'],
         ['49 / 67', 'This counts false positives among positive screens.']],
        'The positive predictive value here is about 26.9%.'),
      step('reason', 'Comparison', ['Both clinics have 90% sensitivity and 95% specificity.', 'Reference prevalence is 10% in A and 2% in B.'], undefined,
        'Why is a positive screen less predictive in B?',
        [['Fewer people have the condition, so false positives form a larger share of positive screens.', 'The true-positive count falls from 90 to 18, while false positives rise from 45 to 49.'],
         ['The false-positive rate among reference negatives increased.', 'It remains 5% in both groups.'],
         ['The assay missed a larger proportion of reference positives.', 'The false-negative proportion is 10% in both groups.']],
        'Predictive values depend on the population being tested.')
    ],
    finalAnswer: 'Positive predictive value fell from 66.7% to 26.9%.',
    reportingNote: 'These are fictional study cohorts. The percentages do not describe a marketed assay.',
    takeaways: ['Use true positives divided by all positive screens.', 'Check prevalence before transferring a predictive value between settings.'], relatedLinks: []
  }
];

export const pilotReading: Record<string, [string, string]> = {
  'pilot-hbv': ['CDC · Hepatitis B serology', 'https://www.cdc.gov/hepatitis-b/hcp/diagnosis-testing/index.html'],
  'pilot-correction': ['CLIA · Test reports, paragraph (k)', 'https://www.law.cornell.edu/cfr/text/42/493.1291#k'],
  'pilot-ppv': ['ASCP · Laboratory mathematics, section IV.D', 'https://www.ascp.org/boc/docs/default-source/explore-credentials/content-guidelines/ascp_ascpi_m_sm_content_guideline.pdf#page=7'],
  'pilot-urine-identity': ['VCU Health · Specimen acceptability policy example', 'https://pathology.vcu.edu/media/pathology/catalog/VCUMCPathologySpecimenAcceptabilityCriteria3.05.2026.pdf'],
  'pilot-wound-source': ['Johns Hopkins · Specimen source and acceptability', 'https://pathology.jhu.edu/build/assets/department/files/Specimen-Collection-Guidelines-new.pdf']
};
