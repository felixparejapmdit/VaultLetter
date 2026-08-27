import { LetterRecord } from '../types/letter';

export const INITIAL_MOCK_LETTERS: LetterRecord[] = [
  {
    id: 'mock-doc-001',
    trackingNumber: 'WC24-041',
    type: 'OUTGOING',
    title: 'Progress Billing Claim #07 - Substructure & Foundation Works',
    sender: 'Vanguard Civil Construction Ltd.',
    recipient: 'Apex Infrastructure Group & Municipal Development Board',
    category: 'Billing',
    date: '2026-08-20',
    deadline: '2026-09-05',
    urgency: 'High',
    status: 'Pending Action',
    summary:
      'Formal submission of Interim Payment Certificate #07 covering completed deep piling, reinforced cap beams, and subterranean drainage systems for Sector B (Total: $428,500.00).',
    content: `REF: WC24-041 / PBC-07
DATE: 20 August 2026

TO:
Apex Infrastructure Group
Attn: Senior Quantity Surveyor & Project Engineer
Municipal Development Board Project Office

SUBJECT: INTERIM PROGRESS CLAIM #07 - SUBSTRUCTURE & FOUNDATION COMPLETION

Dear Project Team,

We hereby submit our Progress Claim #07 for substructure works executed between 01 July 2026 and 15 August 2026 at the Metro Interchange Complex (Contract Ref: MIC-2024-C3).

Summary of Valued Works:
1. Bored Micro-Piles (Grid A1 - D12): 100% Completed ($215,000.00)
2. Grade Beams & Waterproofing Membrane: 85% Completed ($142,000.00)
3. Perimeter French Drains & Sump Pits: 90% Completed ($71,500.00)
Total Claim Value (Net of 5% Retention): $407,075.00

Please review the attached QS inspection sheets and issue the Endorsement Certificate within 14 calendar days.

Sincerely,
Marcus Vance, P.Eng.
Lead Project Director, Vanguard Civil`,
    actionItems: [
      {
        id: 'act-001-1',
        title: 'Verify QS site joint measurement logs with Clerk of Works',
        assignedTo: 'Marcus Vance',
        dueDate: '2026-08-30',
        completed: true,
        completedAt: '2026-08-25T14:30:00Z',
      },
      {
        id: 'act-001-2',
        title: 'Follow up with Apex QS for Interim Payment Certificate release',
        assignedTo: 'Billing Dept',
        dueDate: '2026-09-05',
        completed: false,
      },
    ],
    suggestedReply:
      'Acknowledge receipt of IPC #07 and confirm scheduled joint measurement inspection with Apex engineering team on Tuesday.',
    tags: ['Progress Claim', 'Foundation', 'Sector B', 'QS Valuation'],
    hasAttachment: true,
    attachmentName: 'IPC_07_Valuation_Sheet.pdf',
    attachmentType: 'application/pdf',
    attachmentSize: 1420000,
    createdAt: '2026-08-20T08:30:00Z',
    updatedAt: '2026-08-25T14:30:00Z',
  },
  {
    id: 'mock-doc-002',
    trackingNumber: 'VEM24-00891',
    type: 'INCOMING',
    title: 'Structural Engineer Endorsement - Sector 4 Post-Tensioned Slab',
    sender: 'Ove & Partners Consulting Structural Engineers',
    recipient: 'Vanguard Civil Construction Ltd.',
    category: 'Endorsement',
    date: '2026-08-22',
    deadline: '2026-09-01',
    urgency: 'Critical',
    status: 'In Progress',
    summary:
      'Formal engineering endorsement with critical caveats regarding hydraulic jacking stress thresholds on the Level 3 suspended transfer slab.',
    content: `LETTER REF: VEM24-00891
ENDORSEMENT CODE: SE-2026-PT-044
DATE: 22 August 2026

TO: Main Contractor (Vanguard Civil Construction)
CC: Municipal Building Inspectorate

SUBJECT: CONDITIONAL ENDORSEMENT FOR POST-TENSIONING TENDON STRESSING (LEVEL 3)

We have reviewed the elongation records and 7-day cylinder compressive strength test results (Batch C45/55 #22-26).

ENDORSEMENT STATUS: CONDITIONALLY APPROVED
Conditions:
1. Stage 1 tensioning is permitted to proceed up to 70% of ultimate tendon capacity.
2. Stage 2 full lock-off tensioning MUST NOT proceed until 14-day compressive test confirms minimum 38 MPa.
3. Daily crack monitoring gauges must be installed at Grid B3/B4 column junctions during hydraulic jacking.

Failure to observe these parameters invalidates structural warranty.

Regards,
Dr. Helena Thorne, CEng MIStructE
Principal Structural Consultant`,
    actionItems: [
      {
        id: 'act-002-1',
        title: 'Calibrate hydraulic jacks and load cells with third-party testing agency',
        assignedTo: 'PT Subcontractor',
        dueDate: '2026-08-28',
        completed: true,
        completedAt: '2026-08-26T10:00:00Z',
      },
      {
        id: 'act-002-2',
        title: 'Install precision crack monitoring gauges at Grid B3/B4 before Stage 1 pull',
        assignedTo: 'Site QA/QC Engineer',
        dueDate: '2026-08-30',
        completed: false,
      },
      {
        id: 'act-002-3',
        title: 'Submit 14-day concrete cube crush reports to Dr. Thorne for Stage 2 sign-off',
        assignedTo: 'Materials Lab',
        dueDate: '2026-09-01',
        completed: false,
      },
    ],
    suggestedReply:
      'Confirm receipt of conditional endorsement VEM24-00891, attach the calibration certs for the hydraulic jack, and schedule the crack gauge inspection.',
    tags: ['PT Slab', 'Endorsement', 'Structural', 'Safety Critical'],
    hasAttachment: true,
    attachmentName: 'Structural_Endorsement_VEM24-00891.pdf',
    attachmentType: 'application/pdf',
    attachmentSize: 2850000,
    createdAt: '2026-08-22T09:15:00Z',
    updatedAt: '2026-08-26T10:00:00Z',
  },
  {
    id: 'mock-doc-003',
    trackingNumber: 'WC24-042',
    type: 'OUTGOING',
    title: 'Request for Variation Order #03 - MEP Duct Redirection at Basement 2',
    sender: 'Vanguard Civil Construction Ltd.',
    recipient: 'City Central Transport Authority (Client)',
    category: 'Variation Order',
    date: '2026-08-24',
    deadline: '2026-09-08',
    urgency: 'Medium',
    status: 'Sent',
    summary:
      'Notification of unforeseen clashes between high-voltage busway conduits and storm drainage lines at B2 utility tunnel, requesting formal Variation Order approval.',
    content: `LETTER REF: WC24-042
DATE: 24 August 2026

TO: City Central Transport Authority
Attn: Project Management Unit

SUBJECT: NOTICE OF CLASH & VARIATION REQUEST VO-03 (B2 TUNNEL UTILITIES)

During BIM coordination and on-site core drilling at Basement 2 (Zone C), an unmapped 400mm municipal fiber conduit was discovered directly intersecting the designed primary HVAC intake route.

Proposed Mitigation:
- Reroute HVAC duct 1.2m southward beneath main transfer beam.
- Additional galvanized steel hangers and acoustic dampening collars required.
- Cost estimate: $18,450.00
- Schedule impact: Zero net delay if approved by 08 September 2026.

Kindly review and return signed Variation Order #03.

Yours faithfully,
David Sterling
Lead MEP Project Manager`,
    actionItems: [
      {
        id: 'act-003-1',
        title: 'Provide revised BIM clash detection model (Revit 2026) to Client PM',
        assignedTo: 'BIM Coordinator',
        dueDate: '2026-08-29',
        completed: false,
      },
      {
        id: 'act-003-2',
        title: 'Obtain signed VO-03 authorizing expenditure of $18,450.00',
        assignedTo: 'Commercial Director',
        dueDate: '2026-09-08',
        completed: false,
      },
    ],
    suggestedReply:
      'Formal reminder template for Client PM emphasizing schedule preservation upon immediate VO sign-off.',
    tags: ['Variation Order', 'MEP', 'BIM Clash', 'Basement 2'],
    hasAttachment: false,
    createdAt: '2026-08-24T11:00:00Z',
    updatedAt: '2026-08-24T11:00:00Z',
  },
  {
    id: 'mock-doc-004',
    trackingNumber: 'VEM24-00912',
    type: 'INCOMING',
    title: 'Site Safety & Environmental Compliance Audit Notice',
    sender: 'State Department of Occupational Safety and Environment (DOSE)',
    recipient: 'Vanguard Civil Construction Ltd.',
    category: 'Compliance',
    date: '2026-08-26',
    deadline: '2026-08-31',
    urgency: 'Critical',
    status: 'Pending Action',
    summary:
      'Urgent compliance memo following unannounced site audit regarding sediment runoff control and heavy crane exclusion zoning on the West perimeter.',
    content: `OFFICIAL COMPLIANCE NOTICE: VEM24-00912
ISSUING BODY: Department of Occupational Safety and Environment
DATE OF AUDIT: 25 August 2026

TO: Safety Director & Main Contractor

MANDATORY ACTIONS REQUIRED:
1. West Gate silt trap barrier was found partially clogged with gravel. Immediate desilting required within 48 hours to prevent stormwater contamination.
2. Crane #3 swing radius perimeter requires dual physical barricading during lifting operations across pedestrian buffer zone.
3. Submit rectified photo log and signed Tool-Box Talk attendance sheets by 31 August 2026, 17:00 HRS.

Non-compliance by deadline will trigger a Stop-Work Order on Zone W.

Inspector J. Reynolds
Chief Compliance Officer`,
    actionItems: [
      {
        id: 'act-004-1',
        title: 'Desilt West Gate sediment retention pond and reinforce geotextile silt fence',
        assignedTo: 'HSE Team',
        dueDate: '2026-08-28',
        completed: true,
        completedAt: '2026-08-27T08:00:00Z',
      },
      {
        id: 'act-004-2',
        title: 'Install heavy-duty barricading and flashing beacon around Crane #3 swing zone',
        assignedTo: 'Rigger Foreman',
        dueDate: '2026-08-29',
        completed: false,
      },
      {
        id: 'act-004-3',
        title: 'Compile rectified compliance photo log and submit formal response before 5 PM',
        assignedTo: 'HSE Director',
        dueDate: '2026-08-31',
        completed: false,
      },
    ],
    suggestedReply:
      'Submit formal Rectification Letter with photo evidence and updated HSE risk assessment matrix to Inspector J. Reynolds.',
    tags: ['Safety Audit', 'DOSE Compliance', 'Urgent', 'Silt Barrier'],
    hasAttachment: true,
    attachmentName: 'DOSE_Audit_Findings_VEM24-00912.pdf',
    attachmentType: 'application/pdf',
    attachmentSize: 980000,
    createdAt: '2026-08-26T14:20:00Z',
    updatedAt: '2026-08-27T08:00:00Z',
  },
  {
    id: 'mock-doc-005',
    trackingNumber: 'WC24-043',
    type: 'OUTGOING',
    title: 'Site Instruction #18 - Subcontractor Waterproofing Membrane Rectification',
    sender: 'Vanguard Civil Construction Ltd.',
    recipient: 'HydraShield Waterproofing Specialists Corp.',
    category: 'Subcontractor',
    date: '2026-08-27',
    deadline: '2026-09-03',
    urgency: 'Medium',
    status: 'In Progress',
    summary:
      'Contractor directive instructing HydraShield to re-lap 120m of SBS bituminous membrane along the Podium Roof parapet joint due to water ponding defects.',
    content: `SITE INSTRUCTION: SI-2026-18 (Ref: WC24-043)
DATE: 27 August 2026

TO: HydraShield Waterproofing Specialists
Attn: Operations Manager

SUBJECT: MANDATORY RECTIFICATION OF ROOF PODIUM WATERPROOFING LAP JOINTS

Following visual QA inspection on 26 August 2026, severe blistering and insufficient 50mm lap overlap (specified minimum: 100mm) were detected at Podium Roof Grid F7-F14.

You are instructed to:
1. Strip compromised torch-applied membrane across the specified 120m perimeter.
2. Re-prime concrete substrate with quick-drying bitumen primer.
3. Apply double-layer torch-on membrane with minimum 120mm staggered joints.
4. Execute 24-hour flood ponding test witnessed by our QA/QC Engineer.

Rectification must be finished by 03 September 2026 without cost to Main Contractor.

Signed,
Kevin O'Connor
Senior QA/QC Manager`,
    actionItems: [
      {
        id: 'act-005-1',
        title: 'Conduct joint site walk with HydraShield Operations Manager',
        assignedTo: 'Kevin O Connor',
        dueDate: '2026-08-28',
        completed: false,
      },
      {
        id: 'act-005-2',
        title: 'Witness and sign off on 24-hour water ponding test',
        assignedTo: 'QA Engineer',
        dueDate: '2026-09-03',
        completed: false,
      },
    ],
    suggestedReply:
      'Formal transmittal notice transmitting Site Instruction #18 and requesting signed acknowledgment within 24 hours.',
    tags: ['Site Instruction', 'Waterproofing', 'Subcontractor', 'Podium'],
    hasAttachment: false,
    createdAt: '2026-08-27T07:10:00Z',
    updatedAt: '2026-08-27T07:10:00Z',
  },
  {
    id: 'mock-doc-006',
    trackingNumber: 'VEM24-00925',
    type: 'INCOMING',
    title: 'Architectural Clarification Memo - Curtain Wall Mullion Spacing',
    sender: 'Studio Forma Architects & Facade Consultants',
    recipient: 'Vanguard Civil Construction Ltd.',
    category: 'Memo',
    date: '2026-08-27',
    deadline: '2026-09-10',
    urgency: 'Low',
    status: 'Draft',
    summary:
      'Architectural response providing revised detail drawing (DWG-CW-301) adjusting vertical mullion thermal break clips to accommodate acoustic double-glazing units.',
    content: `MEMORANDUM REF: VEM24-00925 / RFI-ARC-088
DATE: 27 August 2026

TO: Vanguard Civil Construction
ATTN: Facade Project Division

SUBJECT: RESPONSE TO RFI #88 - CURTAIN WALL MULLION DETAIL (EAST ELEVATION)

In response to contractor query regarding acoustic glass thickness tolerances on East Elevation Floors 5 to 12, please refer to attached revised architectural detail Sheet DWG-CW-301 Rev C.

Key revisions:
- Gasket groove depth increased by 4mm.
- Pressure plate fasteners spaced at 250mm c/c with EPDM isolator washers.
- Anodized bronze finish code confirmed as RAL 8019 Matt.

Please update your fabrication shop drawings accordingly.

Best regards,
Aria Chen, AIA
Principal Architect, Studio Forma`,
    actionItems: [
      {
        id: 'act-006-1',
        title: 'Issue DWG-CW-301 Rev C to Aluminum Glazing Fabricator',
        assignedTo: 'Facade Engineer',
        dueDate: '2026-08-31',
        completed: false,
      },
      {
        id: 'act-006-2',
        title: 'Revise shop drawings and resubmit for final architectural stamp',
        assignedTo: 'Drafting Dept',
        dueDate: '2026-09-10',
        completed: false,
      },
    ],
    suggestedReply:
      'Confirm transmittal of Rev C detail to fabricator and commit to resubmitting shop drawings by September 10th.',
    tags: ['Facade', 'Curtain Wall', 'RFI Response', 'Architectural'],
    hasAttachment: true,
    attachmentName: 'DWG-CW-301_RevC_Details.pdf',
    attachmentType: 'application/pdf',
    attachmentSize: 3100000,
    createdAt: '2026-08-27T10:00:00Z',
    updatedAt: '2026-08-27T10:00:00Z',
  },
];
