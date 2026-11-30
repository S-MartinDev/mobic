/*
 * AQA A-level Required Practicals bank (Biology 7402, Chemistry 7405).
 * REVIEW BEFORE RELEASE
 * - Corrected from the source notes: several spec references; calorimetry timing and sign convention;
 *   Group 2 and halide tests; transition metal carbonate reactions.
 * - BIO-RP6 has no section number: confirm it against the current AQA specification.
 * - Video IDs are copied from the supplied links; playback and embed permission are untested.
 * - Check methods and safety against the AQA practical handbooks and CLEAPSS guidance.
 * Lists are pipe-delimited and use String.raw so KaTeX backslashes survive.
 */

export type Subject = "Biology" | "Chemistry";

export interface QuizItem {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface PracticalVideo {
  label: string;
  videoId: string;
}

export interface RequiredPractical {
  id: string;
  subject: Subject;
  number: number;
  code: string;
  title: string;
  specRef: string;
  videoId: string;
  extraVideos: PracticalVideo[];
  summary: string;
  variables: { independent: string[]; dependent: string[]; control: string[] };
  reagents: string[];
  observations: string[];
  apparatus: string[];
  steps: string[];
  examinerNotes: string[];
  safetyAndErrors: string[];
  quiz: QuizItem[];
}

const L = (s: TemplateStringsArray): string[] => s.raw[0].split("|").map((x) => x.trim());

const q = (question: string, options: string[], correctIndex: number, explanation: string): QuizItem => ({
  question,
  options,
  correctIndex,
  explanation,
});

type Input = Omit<RequiredPractical, "id" | "code" | "subject" | "extraVideos" | "reagents" | "observations"> &
  Partial<Pick<RequiredPractical, "extraVideos" | "reagents" | "observations">>;

const make = (subject: Subject, p: Input): RequiredPractical => {
  const code = `${subject === "Biology" ? "BIO" : "CHEM"}-RP${p.number}`;
  return { extraVideos: [], reagents: [], observations: [], ...p, subject, code, id: code.toLowerCase() };
};

const bio = (p: Input) => make("Biology", p);
const chem = (p: Input) => make("Chemistry", p);

const BIOLOGY: RequiredPractical[] = [
  bio({
    number: 1,
    title: "Investigation into the effect of a named variable on the rate of an enzyme-controlled reaction",
    specRef: "7402: 3.1.4.2 Many proteins are enzymes",
    videoId: "A8Ts4V_osvo",
    summary: "Change one factor, such as temperature, pH or substrate concentration, and measure the rate of an enzyme-controlled reaction from product formation or substrate breakdown over time.",
    variables: {
      independent: L`One chosen factor: temperature, pH or substrate concentration`,
      dependent: L`Rate of reaction (substrate broken down or product formed per unit time)`,
      control: L`Enzyme concentration|Substrate concentration (unless independent)|pH (unless independent)|Temperature (unless independent)|Total reaction volume|Reaction time or endpoint`,
    },
    apparatus: L`Enzyme solution|Substrate solution|Test tubes|Pipettes or measuring cylinders|Water baths|Thermometer|Stopwatch|pH buffers (if investigating pH)|Colorimeter and cuvettes (for colour changes)|Safety goggles`,
    steps: L`Prepare enzyme and substrate solutions of known concentration.|Set up water baths at the required temperatures, or buffers at the required pH values.|Bring enzyme and substrate to the working temperature separately.|Add a measured volume of enzyme to the substrate and start the stopwatch immediately.|Measure the progress of the reaction at regular intervals, or time it to a fixed endpoint.|Repeat at each value of the independent variable.|Carry out at least three repeats and calculate a mean.|Calculate rates and compare them.`,
    examinerNotes: L`Keep enzyme and substrate concentrations constant when investigating temperature or pH.|$\text{rate} = \dfrac{\text{change in concentration}}{\text{time}}$|For time to a fixed endpoint, $\text{rate} \propto \dfrac{1}{t}$.|For a progress curve, draw a tangent at $t = 0$ to find the initial rate.|Plot the independent variable on the x-axis and rate on the y-axis.|High temperatures break bonds holding the tertiary structure, so the active site changes shape and the enzyme is denatured.`,
    safetyAndErrors: L`Wear eye protection; enzymes can be irritants or sensitisers.|Take care with hot water baths.|Handle glassware carefully.|Delays in starting the stopwatch affect the rate.|Judge the same endpoint in every trial.|Temperature fluctuations affect enzyme activity.`,
    quiz: [
      q("Why can 1/time be used as a measure of rate?", L`Time is proportional to enzyme concentration|For a fixed endpoint, a shorter time means a faster reaction|Enzymes denature over time|Substrate concentration increases with time`, 1, "The same amount of substrate is converted each time, so a shorter time means a greater rate."),
      q("What happens to an enzyme well above its optimum temperature?", L`Its active site changes shape|Its substrate concentration increases|Its tertiary structure becomes more stable|The activation energy of the uncatalysed reaction rises`, 0, "Bonds maintaining the tertiary structure break, changing the shape of the active site."),
      q("Which must be controlled when investigating the effect of pH?", L`pH|Temperature|The independent variable|Reaction rate`, 1, "Temperature must be constant so that changes in rate can be attributed to pH."),
    ],
  }),
  bio({
    number: 2,
    title: "Preparation of stained squashes of cells from plant root tips to observe stages of mitosis",
    specRef: "7402: 3.2.2 All cells arise from other cells",
    videoId: "K2_FZRdjQH4",
    summary: "Prepare a stained root tip squash, identify the stages of mitosis with an optical microscope and calculate the mitotic index.",
    variables: {
      independent: L`Not a manipulated experiment: root tip or field of view observed`,
      dependent: L`Number of cells in each stage; mitotic index`,
      control: L`Region of root examined|Staining time|Magnification|Counting rules`,
    },
    apparatus: L`Garlic or onion root tips|Optical microscope|Slides and coverslips|Mounted needle|Forceps|Scalpel|Stain such as acetic orcein or toluidine blue|Hydrochloric acid|Pipette|Paper towel|Eye protection and gloves`,
    steps: L`Select a young, actively growing root tip.|Cut about 5 mm from the tip, which contains the meristem.|Treat with hydrochloric acid, as the school method specifies, to separate the cells.|Rinse and place the tip on a slide.|Add stain so that chromosomes are visible.|Lower a coverslip and press down firmly without sliding it, to give a thin layer of cells.|Observe under low power, then high power, and identify the stages.|Count cells in interphase and mitosis and calculate the mitotic index.`,
    examinerNotes: L`Use the meristem because its cells divide by mitosis.|Stain increases contrast so chromosomes can be seen.|Squashing gives a single layer of cells so light passes through.|$\text{mitotic index} = \dfrac{\text{number of cells in mitosis}}{\text{total number of cells}}$|Identify prophase, metaphase, anaphase and telophase from chromosome appearance and position.|Do not move the coverslip sideways: this damages chromosomes.`,
    safetyAndErrors: L`Hydrochloric acid is hazardous: wear goggles and gloves.|Stains irritate and mark skin.|Cut away from fingers with the scalpel.|Coverslips break easily.|Avoid counting a cell twice.|Count several fields of view to reduce sampling error.`,
    quiz: [
      q("Why is the root tip used?", L`It contains mature xylem|It contains actively dividing meristematic cells|Its cells have the largest vacuoles|It contains no cells`, 1, "Meristematic cells divide frequently by mitosis."),
      q("Which expression gives the mitotic index?", L`Total cells ÷ cells in mitosis|Cells in interphase ÷ total cells|Cells in mitosis ÷ total cells|Cells in mitosis × total cells`, 2, "It is the proportion of observed cells that are in mitosis."),
      q("In which stage do chromosomes line up at the equator?", L`Prophase|Metaphase|Anaphase|Telophase`, 1, "They align at the equator in metaphase, before sister chromatids separate."),
    ],
  }),
  bio({
    number: 3,
    title: "Production of a dilution series of a solute to produce a calibration curve with which to identify the water potential of plant tissue",
    specRef: "7402: 3.2.3 Transport across cell membranes",
    videoId: "k1O9jBHgsxs",
    summary: "Immerse plant tissue in sucrose solutions of known concentration and find the concentration that gives no net movement of water, then convert it to a water potential.",
    variables: {
      independent: L`Sucrose concentration`,
      dependent: L`Percentage change in mass`,
      control: L`Initial dimensions of tissue|Temperature|Immersion time|Volume of solution|Tissue source|Blotting method`,
    },
    apparatus: L`Potato tuber|Cork borer|Scalpel and ruler|Balance|Boiling tubes or beakers|Sucrose stock solution|Distilled water|Pipettes or measuring cylinders|Paper towels|Labels`,
    steps: L`Make a dilution series of sucrose solutions using $c_1V_1 = c_2V_2$.|Cut cylinders of equal diameter with a cork borer and remove any skin.|Cut them to equal length and blot the surfaces.|Record each initial mass.|Place each cylinder in a separate labelled solution.|Leave for a fixed time at constant temperature, with tubes covered.|Remove, blot consistently and record final mass.|Plot percentage change in mass against concentration and read off the x-intercept.`,
    examinerNotes: L`$\%\ \text{change} = \dfrac{\text{final mass} - \text{initial mass}}{\text{initial mass}} \times 100$|Plot concentration on the x-axis and percentage change on the y-axis.|Where the line crosses the x-axis there is no net movement of water.|Use a reference table to convert that concentration to the water potential of the tissue.|Water moves by osmosis from higher to lower water potential across a partially permeable membrane.`,
    safetyAndErrors: L`Take care with scalpels and cork borers.|Use a balance on a level surface.|Inconsistent blotting changes measured mass.|Unequal dimensions change surface area to volume ratio.|Evaporation changes concentration.|Inaccurate dilutions affect the estimate.`,
    quiz: [
      q("What does the x-intercept of the graph represent?", L`Maximum water uptake|No net movement of water|Maximum water loss|Complete plasmolysis`, 1, "The water potential of the solution equals that of the tissue."),
      q("Tissue is placed in a solution of higher water potential. What happens?", L`Water enters cells by osmosis|Water leaves cells by osmosis|Active transport stops permanently|The cell wall becomes partially permeable`, 0, "Water moves down the water potential gradient into the cells."),
      q("Why is percentage change in mass used?", L`It removes all errors|It allows for different initial masses|It measures water potential directly|It removes the need for repeats`, 1, "Percentage change allows samples of different starting mass to be compared."),
    ],
  }),
  bio({
    number: 4,
    title: "Investigation into the effect of a named variable on the permeability of cell-surface membranes",
    specRef: "7402: 3.2.3 Transport across cell membranes",
    videoId: "Hc3Mg0Yc7kI",
    summary: "Change temperature or ethanol concentration and use a colorimeter to measure the betalain pigment released from beetroot.",
    variables: {
      independent: L`Temperature or ethanol concentration`,
      dependent: L`Absorbance of the surrounding solution`,
      control: L`Size and surface area of beetroot|Volume of solution|Immersion time|Beetroot source|Colorimeter filter or wavelength|pH`,
    },
    apparatus: L`Beetroot|Cork borer|Scalpel and ruler|Test tubes|Distilled water or ethanol solutions|Water baths and thermometer|Colorimeter and cuvettes|Pipettes|Stopwatch|Eye protection`,
    steps: L`Cut beetroot cylinders of equal diameter.|Cut them to equal length.|Rinse thoroughly to remove pigment released by cutting.|Add equal volumes of solution to labelled tubes.|Equilibrate the tubes at the required temperatures.|Add one piece to each tube and leave for the same time.|Remove the beetroot, mix, and measure absorbance against a blank.|Repeat and calculate mean absorbance.`,
    examinerNotes: L`Betalain is held in the vacuole, so it must cross the tonoplast and cell-surface membrane.|Higher absorbance means more pigment released and so greater permeability.|High temperature increases phospholipid movement and denatures membrane proteins.|Ethanol dissolves lipids and disrupts the bilayer.|Use a green filter, which red pigment absorbs strongly.`,
    safetyAndErrors: L`Ethanol is highly flammable: no naked flames.|Wear goggles.|Take care with hot water and scalpels.|Unequal pieces change surface area.|Poor rinsing gives falsely high absorbance.|Use the same filter and a suitable blank.`,
    quiz: [
      q("Which pigment is released from beetroot?", L`Chlorophyll|Anthocyanin|Betalain|Haemoglobin`, 2, "Beetroot vacuoles contain red betalain pigment."),
      q("Why does high temperature increase permeability?", L`More bilayers form|It disrupts membrane structure|Proteins become carbohydrates|Cellulose production increases`, 1, "Phospholipids move more and membrane proteins denature, leaving gaps."),
      q("What does a higher absorbance indicate?", L`Less pigment in solution|More pigment in solution|Lower permeability|Fewer cells`, 1, "More betalain in the solution absorbs more light."),
    ],
  }),
  bio({
    number: 5,
    title: "Dissection of animal or plant gas exchange or mass transport system, or of an organ within such a system",
    specRef: "7402: 3.3 Organisms exchange substances with their environment",
    videoId: "VCskwk9b1kk",
    summary: "Dissect a suitable specimen, identify structures in a gas exchange or mass transport system and relate structure to function.",
    variables: {
      independent: L`Not applicable to a structural dissection`,
      dependent: L`Not applicable to a structural dissection`,
      control: L`Not applicable; record specimen type and use consistent identification criteria`,
    },
    apparatus: L`Specimen (for example heart, lungs, fish gills or insect)|Dissecting tray|Scissors and scalpel|Forceps|Mounted needles and pins|Ruler|Gloves, goggles and laboratory coat|Identification diagram`,
    steps: L`Place the specimen in a tray and identify external features.|Pin it securely where necessary.|Make careful, shallow incisions.|Expose the relevant structures without damaging them.|Identify the structures using a diagram.|Look for adaptations for exchange or transport.|Measure structures where appropriate.|Make a labelled scientific drawing and relate structure to function.`,
    examinerNotes: L`Relate structure to function rather than only naming parts.|Alveoli give a large surface area; their thin epithelium gives a short diffusion pathway.|Ventilation and blood flow maintain concentration gradients.|In plants, distinguish xylem from phloem by position, structure and function.|Drawings use clear continuous lines, no shading, ruled label lines and a scale.`,
    safetyAndErrors: L`Cut away from the body and keep blades sharp.|Wear gloves and wash hands.|Disinfect surfaces and instruments.|Dispose of biological waste as instructed.|Deep cuts can destroy structures.`,
    quiz: [
      q("What gives the lungs a large surface area?", L`Thick muscular walls|Very many small alveoli|A lack of blood supply|An impermeable lining`, 1, "Millions of alveoli give a very large total surface area."),
      q("Which vessel carries oxygenated blood from lungs to heart?", L`Pulmonary artery|Vena cava|Pulmonary vein|Aorta`, 2, "The pulmonary vein returns oxygenated blood to the left atrium."),
      q("Which tissue transports sucrose in plants?", L`Xylem|Phloem|Epidermis|Meristem`, 1, "Phloem translocates assimilates from sources to sinks."),
    ],
  }),
  bio({
    number: 6,
    title: "Use of aseptic techniques to investigate the effect of antimicrobial substances on microbial growth",
    specRef: "7402: Required practical 6",
    videoId: "lGtWG28sKUg",
    summary: "Use aseptic technique to compare antimicrobial substances by the zones of inhibition they produce on a bacterial lawn.",
    variables: {
      independent: L`Type or concentration of antimicrobial`,
      dependent: L`Diameter or area of the zone of inhibition`,
      control: L`Bacterial strain and inoculum|Agar type and depth|Disc size and volume of solution|Incubation temperature|Incubation time`,
    },
    apparatus: L`Sterile nutrient agar plates|Approved non-pathogenic bacterial culture|Sterile spreader or swabs|Sterile forceps and paper discs|Antimicrobial solutions|Bunsen burner|Marker pen and ruler|Disinfectant and tape|Laboratory coat and eye protection|Incubator`,
    steps: L`Disinfect the bench and work near a Bunsen flame.|Label the base of the plate.|Inoculate the agar evenly using aseptic technique, lifting the lid as little as possible.|Place soaked discs with sterile forceps.|Include a negative control disc containing solvent only.|Tape the lid without sealing all round, and incubate as school rules specify.|Measure zones without opening the plate.|Repeat and calculate means.`,
    examinerNotes: L`Aseptic technique prevents contamination and protects the investigator.|The flame creates an upward current that carries airborne microbes away.|Incubate at no more than 25 °C to reduce the risk of growing human pathogens.|$\text{zone area} = \pi \left(\dfrac{d}{2}\right)^2$|A larger zone indicates greater effect under these conditions; diffusion rate also influences size.`,
    safetyAndErrors: L`Use only approved non-pathogenic organisms.|Never open plates after incubation.|Do not seal completely, which could favour anaerobic pathogens.|Wash hands and disinfect before and after.|Uneven lawns or unequal disc volumes make comparisons unreliable.`,
    quiz: [
      q("What is the main purpose of aseptic technique?", L`Increase mutation rate|Prevent contamination|Increase resistance|Reduce agar concentration`, 1, "It stops unwanted microorganisms entering and limits exposure."),
      q("What does a zone of inhibition show?", L`Increased reproduction|An area without visible bacterial growth|Increased agar permeability|Extra nutrients`, 1, "The antimicrobial has prevented growth around the disc."),
      q("Why incubate at no more than 25 °C?", L`To prevent all growth|To encourage human pathogens|To reduce the risk of growing human pathogens|To denature bacterial enzymes`, 2, "Human pathogens tend to grow best near body temperature."),
    ],
  }),
  bio({
    number: 7,
    title: "Use of chromatography to investigate the pigments isolated from leaves of different plants",
    specRef: "7402: 3.5.1 Photosynthesis",
    videoId: "6sZBtANyuZ8",
    summary: "Separate photosynthetic pigments from different leaves and compare them using Rf values.",
    variables: {
      independent: L`Plant species or leaf type`,
      dependent: L`Number, colour and Rf values of pigments`,
      control: L`Solvent composition|Chromatography paper or plate type|Mass of leaf and volume of extraction solvent|Amount applied|Temperature`,
    },
    apparatus: L`Leaves|Chromatography paper|Running solvent and extraction solvent|Pestle and mortar|Container with lid|Capillary tubes|Pencil and ruler|Gloves and goggles`,
    steps: L`Collect leaves from the plants being compared.|Grind them in a little extraction solvent.|Draw a pencil origin line near the bottom of the paper.|Apply a small, concentrated spot, drying between applications.|Stand the paper in solvent with the level below the origin.|Cover and let the solvent rise.|Remove before the front reaches the top and mark it immediately.|Measure to the centre of each spot and calculate Rf values.`,
    examinerNotes: L`Pencil does not dissolve in the solvent.|The origin stays above the solvent so pigments do not dissolve into the reservoir.|Pigments differ in solubility in the mobile phase and affinity for the stationary phase.|$R_f = \dfrac{\text{distance moved by pigment}}{\text{distance moved by solvent front}}$|Compare Rf values only for the same solvent and conditions.`,
    safetyAndErrors: L`Solvents are flammable: no ignition sources.|Ventilate well or use a fume cupboard.|Wear gloves and eye protection.|Overloading causes overlapping spots.|Pigments fade, so mark spots promptly.`,
    quiz: [
      q("Why is the origin drawn in pencil?", L`It increases solubility|Graphite does not dissolve in the solvent|It prevents evaporation|It extends the solvent front`, 1, "Graphite stays put and does not interfere."),
      q("Which gives Rf?", L`Solvent distance ÷ pigment distance|Pigment distance × solvent distance|Pigment distance ÷ solvent front distance|Pigment distance + solvent distance`, 2, "Rf is the fraction of the solvent front distance travelled by the pigment."),
      q("Why do pigments separate?", L`Identical solubilities|Different solubilities and affinities for the stationary phase|Identical structures|Identical speeds`, 1, "These differences give different distances travelled."),
    ],
  }),
  bio({
    number: 8,
    title: "Investigation into the effect of a named factor on the rate of dehydrogenase activity in extracts of chloroplasts",
    specRef: "7402: 3.5.1 Photosynthesis",
    videoId: "JBQANaPMGao",
    summary: "Use DCPIP as an artificial electron acceptor and follow its reduction in a chloroplast extract with a colorimeter.",
    variables: {
      independent: L`A named factor such as light intensity or wavelength`,
      dependent: L`Rate of decrease in absorbance as DCPIP is reduced`,
      control: L`Chloroplast concentration|DCPIP concentration|Total volume|Temperature|pH (buffer)`,
    },
    apparatus: L`Spinach leaves|Cold isotonic buffer|DCPIP solution|Blender or pestle and mortar|Muslin|Centrifuge and tubes|Colorimeter and cuvettes|Lamp|Stopwatch|Foil|Pipettes|Ice bath|Eye protection`,
    steps: L`Homogenise leaves in cold, isotonic, buffered solution.|Filter to remove debris.|Centrifuge to obtain a chloroplast pellet, resuspend and keep on ice.|Mix chloroplast suspension with DCPIP.|Apply the chosen conditions.|Measure absorbance at regular intervals.|Run controls: a foil-wrapped tube, and a tube without chloroplasts.|Repeat and compare rates.`,
    examinerNotes: L`Oxidised DCPIP is blue; reduced DCPIP is colourless, so the mixture turns green.|DCPIP accepts electrons in place of NADP.|The electrons come from photoionisation of chlorophyll in the light-dependent reaction.|The buffer is cold to reduce enzyme activity during extraction, isotonic to prevent osmotic damage and buffered to maintain pH.|A faster fall in absorbance means greater dehydrogenase activity.`,
    safetyAndErrors: L`Wear gloves and eye protection with DCPIP.|Balance centrifuge tubes.|Keep water away from electrical equipment.|A lamp can heat the sample: use a water screen.|Damaged chloroplasts or uneven suspensions affect results.`,
    quiz: [
      q("What colour change occurs when DCPIP is reduced?", L`Colourless to blue|Blue to colourless|Colourless to red|A precipitate forms`, 1, "Oxidised DCPIP is blue and reduced DCPIP is colourless."),
      q("What is the role of DCPIP?", L`Enzyme|Artificial electron acceptor|Photosynthetic pigment|Proton pump`, 1, "It accepts electrons in place of NADP."),
      q("Why include a dark control?", L`To measure the Calvin cycle|To show whether DCPIP is reduced without light|To add chlorophyll|To protect chloroplasts`, 1, "It shows that reduction depends on light."),
    ],
  }),
  bio({
    number: 9,
    title: "Investigation into the effect of a named variable on the rate of respiration of cultures of single-celled organisms",
    specRef: "7402: 3.5.2 Respiration",
    videoId: "h3dQ_H0ueN4",
    summary: "Change temperature or substrate concentration and measure the rate of respiration of yeast with a redox indicator or respirometer.",
    variables: {
      independent: L`Temperature or substrate concentration`,
      dependent: L`Rate of respiration (indicator colour change or gas uptake)`,
      control: L`Yeast concentration and volume|Substrate concentration (unless independent)|Temperature (unless independent)|pH|Indicator volume`,
    },
    apparatus: L`Yeast suspension|Glucose solution|Test tubes|Water baths and thermometer|Stopwatch|Methylene blue or resazurin|Respirometer (alternative method)|Potassium hydroxide or soda lime (respirometer)|Pipettes|Eye protection`,
    steps: L`Prepare a yeast suspension of known concentration and stir before sampling.|Prepare the substrate solutions.|Equilibrate yeast and substrate separately at the working temperature.|Mix and add the indicator.|Start the stopwatch immediately.|Time the colour change without shaking, or measure gas uptake in a respirometer.|Repeat at each value.|Calculate rates and compare.`,
    examinerNotes: L`Redox indicators change colour when reduced by electrons from respiration.|Methylene blue turns from blue to colourless when reduced.|Shaking adds oxygen, which can reoxidise the indicator.|$\text{rate} \propto \dfrac{1}{t}$ for the same colour endpoint.|In a respirometer, carbon dioxide is absorbed so fluid movement reflects oxygen uptake.|$V = \pi r^2 d$ gives the volume change from the distance moved.`,
    safetyAndErrors: L`Wear eye protection.|Potassium hydroxide is corrosive.|Take care with hot water.|Check a respirometer is airtight.|Use a control tube for temperature and pressure changes.|Judging colour is subjective: compare with a standard.`,
    quiz: [
      q("What does a redox indicator respond to?", L`ATP concentration directly|Reduction and oxidation|Glucose concentration directly|Cell number directly`, 1, "Its colour changes when it gains or loses electrons."),
      q("Why is carbon dioxide absorbed in a respirometer?", L`To raise oxygen concentration|So volume change reflects oxygen uptake|To speed respiration|To stop glucose breakdown`, 1, "Otherwise carbon dioxide released would mask oxygen taken up."),
      q("Which stage produces most ATP in aerobic respiration?", L`Glycolysis|Oxidative phosphorylation|Link reaction|Krebs cycle`, 1, "Oxidative phosphorylation yields most of the ATP."),
    ],
  }),
  bio({
    number: 10,
    title: "Investigation into the effect of an environmental variable on the movement of an animal using either a choice chamber or a maze",
    specRef: "7402: 3.6.1.1 Survival and response",
    videoId: "LG1cLm1jOG8",
    summary: "Use a choice chamber or maze to test whether a small invertebrate shows a behavioural response to a stimulus.",
    variables: {
      independent: L`Humidity or light intensity`,
      dependent: L`Number of animals in each region after a fixed time, or turning behaviour`,
      control: L`Number and species of animals|Time allowed|Temperature|Other environmental conditions|Chamber dimensions`,
    },
    apparatus: L`Choice chamber or maze|Woodlice or maggots|Damp paper and drying agent|Lamp and covers|Thermometer|Stopwatch|Soft brush`,
    steps: L`Set up contrasting conditions that differ in one variable only.|Allow time for the conditions to establish.|Introduce a known number of animals centrally.|Allow a fixed time for movement.|Count the animals in each region.|Repeat with fresh or rested animals.|Swap the positions of the conditions between trials.|Analyse and return the animals unharmed.`,
    examinerNotes: L`Taxis is a directional response; kinesis is a change in the rate of movement or turning that is not directional.|A final distribution alone cannot distinguish taxis from kinesis.|The null hypothesis is that animals are distributed equally.|$\chi^2 = \sum \dfrac{(O - E)^2}{E}$ is suitable for counts in categories.|If $\chi^2$ exceeds the critical value at $p = 0.05$, reject the null hypothesis.`,
    safetyAndErrors: L`Handle animals gently and avoid harmful conditions.|Wash hands afterwards.|Drying agents can irritate: keep them separate from animals and skin.|Control positional bias.|Animals may follow one another or become stressed.`,
    quiz: [
      q("Why swap the positions of the conditions?", L`To add animals|To control for positional bias|To raise humidity|To shorten trials`, 1, "It shows the response is to the variable, not the position."),
      q("What is positive phototaxis?", L`Movement away from light|Directional movement towards light|Random movement in darkness|Movement towards humidity`, 1, "A positive taxis is movement towards the stimulus."),
      q("In a humidity preference test, which should stay constant between trials?", L`Humidity difference being tested is varied freely|Number of animals|Nothing|The results`, 1, "A constant number makes trials comparable."),
    ],
  }),
  bio({
    number: 11,
    title: "Production of a dilution series of a glucose solution and use of colorimetric techniques to produce a calibration curve to identify the concentration of glucose in an unknown 'urine' sample",
    specRef: "7402: 3.6.4 Homeostasis (control of blood glucose)",
    videoId: "s3EiHC8NtDs",
    summary: "Make glucose standards, produce a colorimetric calibration curve and use it to estimate glucose concentration in a simulated urine sample.",
    variables: {
      independent: L`Glucose concentration of standards`,
      dependent: L`Absorbance (or transmission)`,
      control: L`Volume of sample|Volume and concentration of reagent|Heating time and temperature|Colorimeter filter`,
    },
    apparatus: L`Glucose stock solution|Distilled water|Simulated urine sample|Quantitative Benedict's reagent or school-specified glucose reagent|Test tubes|Pipettes|Water bath|Colorimeter and cuvettes|Stopwatch|Eye protection`,
    steps: L`Make a dilution series using $c_1V_1 = c_2V_2$.|Add equal volumes of each standard to labelled tubes.|Add the same volume of reagent to each.|Heat or incubate for a fixed time as the reagent requires.|Prepare a blank and use it to zero the colorimeter, following the school method.|If Benedict's precipitate forms, filter or allow it to settle consistently.|Measure absorbance and plot the calibration curve.|Treat the unknown identically and interpolate its concentration.`,
    examinerNotes: L`A blank corrects for absorbance not caused by glucose.|With Benedict's, measuring the remaining blue filtrate with a red filter means more glucose gives lower absorbance.|Other reagents may give absorbance that rises with glucose, so read the graph for the method used.|Interpolate; do not extrapolate.|Dilute a sample that falls outside the range, then multiply by the dilution factor.`,
    safetyAndErrors: L`Wear goggles and gloves.|Benedict's reagent can irritate.|Take care with hot water.|Keep cuvettes clean and free of fingerprints.|Use the same timing for all samples.`,
    quiz: [
      q("What is a calibration curve used for here?", L`Finding an unknown glucose concentration|Measuring enzyme concentration|Finding water potential|Calculating mitotic index`, 0, "The unknown's reading is matched to a concentration."),
      q("Why use a blank?", L`To add glucose|To correct for background absorbance|To reduce sample volume|To raise temperature`, 1, "It accounts for absorbance from solvent and reagent."),
      q("The unknown falls beyond the most concentrated standard. What next?", L`Extrapolate freely|Ignore it|Dilute it and measure again|Change filter at random`, 2, "Dilute into range, then apply the dilution factor."),
    ],
  }),
  bio({
    number: 12,
    title: "Investigation into the effect of a named environmental factor on the distribution of a given species",
    specRef: "7402: 3.7.4 Populations in ecosystems",
    videoId: "9BtFuHwvBpk",
    summary: "Use random quadrats or a transect to relate an environmental factor to the distribution of a species.",
    variables: {
      independent: L`Environmental factor, or position along a gradient`,
      dependent: L`Species frequency, density or percentage cover`,
      control: L`Quadrat size|Sampling method and effort|Identification criteria|Time of sampling`,
    },
    apparatus: L`Quadrat|Tape measures|Random number generator|Light meter, moisture or pH probe|Identification key|Recording sheet|Calculator`,
    steps: L`Define the area, species and factor.|Choose random sampling to compare areas, or a transect for a gradient.|For random sampling, lay out axes and generate coordinates.|Place quadrats and record abundance.|For a transect, sample at regular intervals along the tape.|Measure the environmental factor at each point.|Take a large enough sample; check with a running mean.|Plot and analyse the data.`,
    examinerNotes: L`Random sampling reduces bias.|A belt transect shows change across a gradient.|A large sample makes the mean more representative.|$r_s = 1 - \dfrac{6\sum d^2}{n(n^2 - 1)}$ tests for a correlation between ranked variables.|Correlation does not show that one factor causes the other.`,
    safetyAndErrors: L`Wear suitable footwear and clothing.|Assess terrain, water and tides.|Avoid harmful plants and wash hands.|Disturb the habitat as little as possible.|Non-random placement and small samples reduce validity.`,
    quiz: [
      q("Why place quadrats at random?", L`So each contains the species|To reduce sampling bias|To raise abundance|To remove environmental variation`, 1, "The investigator does not choose the positions."),
      q("Which method suits an environmental gradient?", L`Random quadrats only|Belt transect|Mark-release-recapture|Chromatography`, 1, "A belt transect records change along the gradient."),
      q("Which test examines correlation between ranked variables?", L`Chi-squared|Student's t-test|Spearman's rank|Hardy-Weinberg`, 2, "Spearman's rank tests for a correlation."),
    ],
  }),
];

const CHEMISTRY: RequiredPractical[] = [
  chem({
    number: 1,
    title: "Make up a volumetric solution and carry out a simple acid–base titration",
    specRef: "7405: 3.1.2 Amount of substance",
    videoId: "LsYXOa38OgE",
    summary: "Prepare a solution of accurately known concentration and use a titration to find an unknown concentration.",
    variables: {
      independent: L`Not a variable investigation: titrant is added until the end point`,
      dependent: L`Titre`,
      control: L`Volume pipetted|Indicator and number of drops|Temperature`,
    },
    reagents: L`Sodium hydrogensulfate or another suitable solid acid|Sodium hydroxide solution|Phenolphthalein or other suitable indicator|Deionised water`,
    observations: L`Phenolphthalein is pink in alkali and colourless in acid|End point is the first permanent colour change|Concordant titres agree within 0.10 cm³`,
    apparatus: L`Balance|Weighing boat and spatula|Beaker, stirring rod and funnel|250 cm³ volumetric flask|25.0 cm³ pipette and filler|50 cm³ burette, stand and clamp|Conical flask|Wash bottle|White tile|Goggles`,
    steps: L`Weigh the solid accurately by difference.|Dissolve it in a beaker in a small volume of deionised water.|Transfer to the volumetric flask through a funnel.|Add rinsings of the beaker, rod and funnel.|Make up to the mark so the bottom of the meniscus sits on the line.|Stopper and invert several times.|Rinse and fill the burette; rinse the pipette and transfer 25.0 cm³ to a conical flask with indicator.|Do a rough titration, then accurate ones until titres are concordant.`,
    examinerNotes: L`Rinse burette and pipette with the solutions they will contain.|Water in the conical flask does not change the moles of analyte.|Read the meniscus at eye level and record burette readings to 0.05 cm³.|Mean only the concordant titres.|$n = cV$ with $V$ in dm³, then apply the mole ratio.`,
    safetyAndErrors: L`Acids and alkalis irritate or burn: wear goggles.|Use a pipette filler.|Remove the funnel from the burette before reading.|Air in the burette tip gives a false titre.|Overshooting makes the titre too large.`,
    quiz: [
      q("Why may the conical flask be left wet with deionised water?", L`It adds moles of analyte|It changes the indicator|It changes analyte moles slightly|It changes volume but not moles of analyte`, 3, "The titre depends on moles of analyte, which water does not change."),
      q("Which titres are averaged?", L`All including the rough|Concordant titres only|The largest only|The first accurate only`, 1, "Concordant titres agree within 0.10 cm³."),
      q("Why read the meniscus at eye level?", L`To avoid parallax error|To raise concentration|To stop evaporation|To fill the flask completely`, 0, "It gives an accurate volume reading."),
    ],
  }),
  chem({
    number: 2,
    title: "Measurement of an enthalpy change",
    specRef: "7405: 3.1.4 Energetics",
    videoId: "GgfrIX-TmQk",
    summary: "Use simple calorimetry and a cooling-curve correction to find an enthalpy change, applying Hess's law where needed.",
    variables: {
      independent: L`Time in the cooling-curve method, or reaction studied`,
      dependent: L`Temperature of the mixture`,
      control: L`Volumes and concentrations|Insulation and apparatus|Stirring`,
    },
    reagents: L`Acid and alkali, or a solid and a solution|Reactants chosen for a Hess cycle`,
    observations: L`Temperature rises for exothermic reactions|Temperature falls for endothermic reactions`,
    apparatus: L`Polystyrene cup and lid|Supporting beaker|Thermometer or probe|Stopwatch|Pipettes or measuring cylinders|Balance|Stirrer|Graph paper|Goggles`,
    steps: L`Support the polystyrene cup in a beaker.|Add a measured volume of the first reactant.|Start the stopwatch and record temperature every minute for a few minutes.|At a recorded time, add the second reactant and stir; take no reading at that instant.|Resume readings and continue well past the maximum or minimum.|Plot temperature against time.|Extrapolate both lines to the time of mixing to find $\Delta T$.|Calculate $q$ and then the molar enthalpy change.`,
    examinerNotes: L`$q = mc\Delta T$, where $m$ is the mass of solution and $c$ is usually 4.18 J g⁻¹ K⁻¹.|Assume a solution density of 1.00 g cm⁻³.|$\Delta H = -\dfrac{mc\Delta T}{1000\,n}$ in kJ mol⁻¹, where $n$ is moles of the limiting reactant (or of water for neutralisation).|Extrapolation corrects for heat transfer during the reaction.|Hess's law: enthalpy change is independent of route, given the same initial and final states.`,
    safetyAndErrors: L`Wear goggles; acids and alkalis are hazardous.|Magnesium with acid releases flammable hydrogen.|Heat loss makes the measured change too small in magnitude.|Assumed density and heat capacity add error.|Incomplete reaction or poor stirring affects results.`,
    quiz: [
      q("Why use a polystyrene cup?", L`To speed the reaction|To reduce heat transfer|To raise specific heat capacity|To stop reaction`, 1, "Polystyrene is a good thermal insulator."),
      q("Why extrapolate the cooling curve?", L`To correct for heat loss|To increase ΔH|To find activation energy|To find Kc`, 0, "It estimates the change had mixing been instantaneous."),
      q("Which equation gives heat transferred?", L`q = mcΔT|q = nRT|q = pV|q = ΔH ÷ n²`, 0, "Mass, specific heat capacity and temperature change give q."),
    ],
  }),
  chem({
    number: 3,
    title: "Investigation of how the rate of a reaction changes with temperature",
    specRef: "7405: 3.1.5 Kinetics",
    videoId: "FdBqD4ylOdw",
    summary: "Time how long sulfur from thiosulfate and acid takes to obscure a cross at different temperatures.",
    variables: {
      independent: L`Temperature`,
      dependent: L`Time for the cross to disappear; relative rate $1/t$`,
      control: L`Concentrations and volumes|Same flask|Same cross|Same observer`,
    },
    reagents: L`Sodium thiosulfate solution|Hydrochloric acid|$\mathrm{Na_2S_2O_3 + 2HCl \rightarrow 2NaCl + SO_2 + S + H_2O}$`,
    observations: L`A pale yellow sulfur precipitate makes the mixture cloudy|Higher temperature gives shorter times`,
    apparatus: L`Conical flask|Measuring cylinders|Water baths|Thermometer|Stopwatch|Paper with black cross|Goggles`,
    steps: L`Place a flask over a marked cross.|Measure sodium thiosulfate into the flask.|Warm it in a water bath.|Warm the acid separately to the same temperature.|Add acid, start the stopwatch and swirl.|View from above and stop when the cross disappears.|Record the temperature of the mixture.|Repeat at other temperatures and calculate $1/t$.`,
    examinerNotes: L`The same amount of sulfur obscures the cross each time, so $\text{rate} \propto 1/t$.|Plot temperature against $1/t$.|A higher temperature greatly increases the proportion of molecules with $E \geq E_a$.|Successful collisions become more frequent.`,
    safetyAndErrors: L`Sulfur dioxide is toxic: use a well-ventilated room or fume cupboard.|Keep temperatures below about 55 °C.|Pour waste into stop bath or as instructed.|Wear goggles.|The endpoint is subjective and temperature can drift.`,
    quiz: [
      q("What causes cloudiness?", L`Sodium chloride|Hydrogen|Sulfur|Oxygen`, 2, "Insoluble sulfur forms."),
      q("Why can 1/t measure rate?", L`The reaction is first order|The same endpoint is used each time|Temperature is in seconds|A fixed gas volume forms`, 1, "A fixed amount of product is timed."),
      q("Why does heating increase rate?", L`Activation energy falls|Particles grow|More molecules have at least the activation energy|Kc must increase`, 2, "A greater proportion of collisions are successful."),
    ],
  }),
  chem({
    number: 4,
    title: "Carry out simple test-tube reactions to identify cations and anions in aqueous solution",
    specRef: "7405: 3.2.2 Group 2 and 3.2.3 Group 7",
    videoId: "DuTuLIzO88c",
    summary: "Identify Group 2 ions, ammonium ions, halide, hydroxide, carbonate and sulfate ions from their reactions.",
    variables: {
      independent: L`Unknown solution and reagent added`,
      dependent: L`Observation`,
      control: L`Similar volumes and concentrations|Clean apparatus`,
    },
    reagents: L`Sodium hydroxide|Sulfuric acid|Nitric acid and silver nitrate|Aqueous ammonia (dilute and concentrated)|Hydrochloric acid and barium chloride|Limewater and litmus`,
    observations: L`With NaOH: Mg²⁺ white precipitate; Ca²⁺ slight white; Sr²⁺ very slight; Ba²⁺ no precipitate|With H₂SO₄: Ba²⁺ and Sr²⁺ white precipitates; Ca²⁺ slight; Mg²⁺ none|NH₄⁺: warming with NaOH gives gas that turns damp red litmus blue|AgCl white, soluble in dilute NH₃|AgBr cream, soluble in concentrated NH₃|AgI yellow, insoluble in NH₃|SO₄²⁻: white precipitate with acidified BaCl₂|CO₃²⁻: effervescence with acid; gas turns limewater cloudy|OH⁻: red litmus turns blue`,
    apparatus: L`Test tubes and rack|Dropping pipettes|Water bath|Bung and delivery tube|Litmus paper|Goggles and gloves`,
    steps: L`Label a fresh sample for each test.|Add NaOH dropwise, then to excess, for Group 2 ions.|Compare with sulfuric acid on fresh samples.|For ammonium, warm with NaOH and test the gas with damp red litmus.|For halides, add nitric acid then silver nitrate, then ammonia.|For sulfate, add hydrochloric acid then barium chloride.|For carbonate, add dilute acid and bubble the gas through limewater.|Test for hydroxide with litmus and record all observations.`,
    examinerNotes: L`Nitric acid removes carbonate without adding a halide; hydrochloric acid would add chloride.|Acid before barium chloride prevents a barium carbonate precipitate.|Group 2 hydroxide solubility increases down the group; sulfate solubility decreases.|$\mathrm{Ag^+(aq) + X^-(aq) \rightarrow AgX(s)}$|$\mathrm{NH_4^+ + OH^- \rightarrow NH_3 + H_2O}$|Test for carbonate before sulfate, and sulfate before halide, in sequential testing.`,
    safetyAndErrors: L`Silver nitrate stains and damages eyes.|Barium chloride is toxic.|Acids and alkalis are hazardous.|Concentrated ammonia must be used in a fume cupboard.|Use clean pipettes to avoid contamination.`,
    quiz: [
      q("Which precipitate shows chloride with silver nitrate?", L`Cream|Yellow|White|Green`, 2, "Silver chloride is white."),
      q("Why acidify with nitric acid first?", L`To make ammonia|To remove interfering ions without adding chloride|To dissolve silver chloride|To add halide`, 1, "It removes carbonate and gives no false halide result."),
      q("Which result identifies ammonia?", L`Damp red litmus turns blue|Damp blue litmus turns red|Limewater turns cloudy|Yellow precipitate`, 0, "Ammonia is alkaline."),
    ],
  }),
  chem({
    number: 5,
    title: "Distillation of a product from a reaction",
    specRef: "7405: 3.3.5 Alcohols",
    videoId: "aUEpAEaSsBU",
    summary: "Oxidise a primary alcohol to an aldehyde and distil it off as it forms to prevent further oxidation.",
    variables: {
      independent: L`Not applicable: preparative practical`,
      dependent: L`Yield of aldehyde`,
      control: L`Quantities of reagents|Heating rate|Collection temperature`,
    },
    reagents: L`Ethanol|Potassium dichromate(VI)|Dilute sulfuric acid|$\mathrm{CH_3CH_2OH + [O] \rightarrow CH_3CHO + H_2O}$`,
    observations: L`Orange to green|Ethanal distils over first|Further oxidation would give ethanoic acid`,
    apparatus: L`Pear-shaped or round-bottomed flask|Still head and thermometer|Liebig condenser|Receiver in iced water|Heat source|Clamps|Anti-bumping granules|Dropping pipette|Goggles and gloves`,
    steps: L`Place acid and oxidising agent in the flask and cool.|Add the alcohol slowly with swirling, keeping it in excess.|Add anti-bumping granules.|Assemble for distillation with water entering the condenser at the bottom.|Set the thermometer bulb level with the side arm.|Heat gently.|Collect the aldehyde in a cooled receiver over a narrow temperature range.|Stop before the flask boils dry and test the product.`,
    examinerNotes: L`The aldehyde has a lower boiling point than the alcohol and acid because it cannot hydrogen bond with itself.|Immediate distillation limits further oxidation.|Dichromate(VI), orange, is reduced to Cr³⁺, green.|Reflux with excess oxidant would give the carboxylic acid.|Anti-bumping granules give smooth boiling.`,
    safetyAndErrors: L`Dichromate(VI) is toxic and carcinogenic.|Sulfuric acid is corrosive.|Ethanol and ethanal are highly flammable.|Use a fume cupboard as required.|Never heat a sealed system.|Poor cooling loses volatile product.`,
    quiz: [
      q("Why distil the aldehyde as it forms?", L`To prevent further oxidation|To oxidise chromium|To raise its boiling point|To stop the alcohol reacting`, 0, "It is removed from the oxidising agent."),
      q("What colour change shows dichromate(VI) reduction?", L`Green to orange|Orange to green|Blue to colourless|Purple to pink`, 1, "Cr₂O₇²⁻ is reduced to Cr³⁺."),
      q("Why add anti-bumping granules?", L`To catalyse|To lower boiling point|To give smooth boiling|To prevent oxidation`, 2, "Small bubbles form evenly."),
    ],
  }),
  chem({
    number: 6,
    title: "Tests for alcohol, aldehyde, alkene and carboxylic acid",
    specRef: "7405: 3.3.6 Organic analysis",
    videoId: "PR6Fqqq4bEE",
    summary: "Distinguish functional groups using colour changes, precipitates and gases.",
    variables: {
      independent: L`Compound and reagent`,
      dependent: L`Observation`,
      control: L`Volumes|Temperature and heating time`,
    },
    reagents: L`Acidified potassium dichromate(VI)|Tollens' reagent|Fehling's solution|Bromine water|Sodium carbonate or hydrogencarbonate|Limewater`,
    observations: L`Primary and secondary alcohols: dichromate turns orange to green on warming|Tertiary alcohols: no change|Aldehydes: silver mirror with Tollens'; brick-red precipitate with Fehling's|Alkenes: bromine water turns orange to colourless|Carboxylic acids: effervescence with carbonate; gas turns limewater cloudy`,
    apparatus: L`Test tubes and rack|Dropping pipettes|Hot water bath|Thermometer|Bung and delivery tube|Goggles and gloves`,
    steps: L`Use a fresh labelled sample for each test.|Add carbonate and watch for effervescence.|Pass any gas into limewater.|Shake a sample with bromine water.|Warm a sample with Tollens' reagent in a water bath.|Warm a sample with Fehling's solution.|Warm a sample with acidified dichromate(VI).|Record observations and deduce the functional group.`,
    examinerNotes: L`Alkenes react with bromine by electrophilic addition.|Aldehydes are oxidised; Ag⁺ is reduced to Ag, and Cu²⁺ to Cu₂O.|Ketones give no reaction with Tollens' or Fehling's.|Dichromate also turns green with aldehydes, so rule these out before concluding alcohol.|Say colourless, not clear.`,
    safetyAndErrors: L`Many organic liquids are flammable: use a water bath.|Bromine water is harmful.|Dichromate(VI) is carcinogenic.|Make Tollens' fresh and never store it.|Sodium, if demonstrated for alcohols, reacts violently with water.|Avoid cross-contamination.`,
    quiz: [
      q("Which reagent tests for C=C?", L`Tollens'|Bromine water|Sodium carbonate|Fehling's`, 1, "Alkenes decolourise bromine water."),
      q("What is a positive Tollens' result?", L`White precipitate|Brick-red precipitate|Silver mirror|Orange solution`, 2, "Silver(I) is reduced to silver."),
      q("Which gas forms from a carboxylic acid and carbonate?", L`Hydrogen|Oxygen|Carbon dioxide|Ammonia`, 2, "The products are a salt, water and carbon dioxide."),
    ],
  }),
  chem({
    number: 7,
    title: "Measuring the rate of reaction by an initial rate method and by a continuous monitoring method",
    specRef: "7405: 3.1.9 Rate equations",
    videoId: "6z-HNNM4JrQ",
    extraVideos: [{ label: "7b", videoId: "_oEGU39k6Gk" }],
    summary: "Use an iodine clock for initial rates, and follow gas volume or mass over time for continuous monitoring.",
    variables: {
      independent: L`Concentration of a chosen reactant; time in continuous monitoring`,
      dependent: L`Clock time; gas volume or mass`,
      control: L`Temperature|Other concentrations|Total volume|Thiosulfate and starch amounts|Surface area of any solid`,
    },
    reagents: L`Potassium iodide, hydrogen peroxide, sulfuric acid, sodium thiosulfate, starch|Magnesium and hydrochloric acid, or another gas-producing reaction|$\mathrm{H_2O_2 + 2H^+ + 2I^- \rightarrow I_2 + 2H_2O}$|$\mathrm{2S_2O_3^{2-} + I_2 \rightarrow S_4O_6^{2-} + 2I^-}$`,
    observations: L`Clock mixture suddenly turns blue-black|Gas volume rises then levels off`,
    apparatus: L`Beakers and test tubes|Burettes or pipettes|Stopwatch|Conical flask|Bung, delivery tube and gas syringe|Balance|Goggles`,
    steps: L`Clock: measure iodide, acid, thiosulfate, starch and water so total volume stays constant.|Add hydrogen peroxide, start timing and mix.|Stop at the blue-black colour.|Repeat at other iodide concentrations.|Monitoring: put acid in a flask connected to a gas syringe.|Add magnesium, fit the bung at once and start timing.|Record volume at regular intervals until constant.|Plot graphs and use gradients to find rates.`,
    examinerNotes: L`A fixed amount of iodine reacts with thiosulfate before the colour appears, so $\text{initial rate} \propto 1/t$.|The tangent at $t = 0$ gives the initial rate.|A $\log$ rate against $\log$ concentration graph has gradient equal to the order.|$\text{rate} = k[\mathrm{A}]^m[\mathrm{B}]^n$|Keep total volume constant so concentration is proportional to volume used.`,
    safetyAndErrors: L`Hydrogen peroxide and acids irritate or corrode.|Hydrogen is flammable.|Wear goggles.|Check for leaks.|Gas lost before the bung is fitted causes error.|Temperature changes alter the rate.`,
    quiz: [
      q("Why does the blue-black colour appear suddenly?", L`Peroxide forms|Iodine reacts with starch once thiosulfate is used up|Iodine becomes iodide|Sulfur forms`, 1, "Iodine then accumulates."),
      q("What is the gradient of a volume–time graph?", L`Activation energy|Equilibrium constant|Rate of gas production|Enthalpy change`, 2, "Change in volume per unit time."),
      q("Why draw a tangent at time zero?", L`To find initial rate|To find yield|To find equilibrium position|To find activation energy`, 0, "Its gradient is the initial rate."),
    ],
  }),
  chem({
    number: 8,
    title: "Measuring the EMF of an electrochemical cell",
    specRef: "7405: 3.1.11 Electrode potentials and electrochemical cells",
    videoId: "JGYvq2WtrxI",
    summary: "Build cells from two half-cells, measure EMF and relate it to electrode potentials.",
    variables: {
      independent: L`Half-cells combined`,
      dependent: L`EMF`,
      control: L`Temperature|Ion concentrations|Clean electrodes|Salt bridge`,
    },
    reagents: L`Zinc and copper electrodes|Zinc sulfate and copper(II) sulfate solutions|Potassium nitrate salt bridge|$\mathrm{Zn(s)\,|\,Zn^{2+}(aq)}$ in series with $\mathrm{Cu^{2+}(aq)\,/\,Cu(s)}$`.length ? L`Zinc and copper electrodes|Zinc sulfate and copper(II) sulfate solutions|Potassium nitrate salt bridge|$\mathrm{Zn + Cu^{2+} \rightarrow Zn^{2+} + Cu}$` : [],
    observations: L`A steady voltage is recorded|Standard Zn/Cu cell is about +1.10 V|Electrons flow from zinc to copper`,
    apparatus: L`Two beakers|Metal strips|Emery paper|Filter paper strip|High-resistance voltmeter|Leads and clips|Thermometer|Goggles`,
    steps: L`Clean each metal with emery paper.|Degrease with propanone if required, away from flames.|Place each metal in a solution of its own ions.|Connect the beakers with filter paper soaked in potassium nitrate.|Connect the electrodes to a high-resistance voltmeter.|Record the reading and which terminal is positive.|Repeat with other half-cells or concentrations.|Compare with calculated values.`,
    examinerNotes: L`A high-resistance voltmeter draws negligible current.|The salt bridge lets ions move to complete the circuit.|Electrons flow through the wire from the more negative electrode to the more positive one.|$E^\theta_{\text{cell}} = E^\theta_{\text{right}} - E^\theta_{\text{left}}$|Standard conditions: 298 K, 100 kPa, 1.00 mol dm⁻³ ions.`,
    safetyAndErrors: L`Copper and zinc salts irritate and harm aquatic life.|Wear eye protection.|Propanone is highly flammable.|Dirty electrodes change readings.|Do not let electrodes or the two solutions touch.|Replace the salt bridge between cells.`,
    quiz: [
      q("What does the salt bridge do?", L`Supplies electrons|Allows ion movement to maintain neutrality|Adds electrode mass|Stops the reaction`, 1, "Ions move between half-cells."),
      q("In a Zn/Cu cell, electrons flow", L`Copper to zinc|Zinc to copper through the wire|Through the salt bridge to zinc|From copper ions to the bridge`, 1, "Zinc is oxidised."),
      q("Which expression gives cell EMF?", L`E anode + E cathode|E negative − E positive|E positive − E negative|E positive × E negative`, 2, "Subtract the more negative potential from the more positive."),
    ],
  }),
  chem({
    number: 9,
    title: "Investigate how pH changes when a weak acid reacts with a strong base and when a strong acid reacts with a weak base",
    specRef: "7405: 3.1.12 Acids and bases",
    videoId: "5PYlaS794yE",
    summary: "Record pH during titrations and compare the curves obtained.",
    variables: {
      independent: L`Volume of solution added`,
      dependent: L`pH`,
      control: L`Initial volume|Concentrations|Temperature|Stirring`,
    },
    reagents: L`Ethanoic acid and sodium hydroxide|Hydrochloric acid and aqueous ammonia|Buffer solutions`,
    observations: L`Weak acid and strong base: buffer region and equivalence above pH 7|Strong acid and weak base: equivalence below pH 7`,
    apparatus: L`pH meter and probe|Burette and stand|Pipette and filler|Beaker|Magnetic stirrer|Wash bottle|Goggles`,
    steps: L`Calibrate the probe with buffers.|Rinse the probe with deionised water.|Pipette a fixed volume into the beaker.|Record the initial pH.|Add small portions from the burette, stir and record steady readings.|Use smaller portions near equivalence.|Continue well past equivalence.|Plot pH against volume and repeat for the other pair, following the school's order of addition.`,
    examinerNotes: L`Equivalence means stoichiometric amounts, not necessarily pH 7.|$pH = -\log_{10}[\mathrm{H^+}]$|$K_a = \dfrac{[\mathrm{H^+}][\mathrm{A^-}]}{[\mathrm{HA}]}$|At half-equivalence for a weak acid, $pH = pK_a$.|Choose an indicator whose range lies on the steep section.`,
    safetyAndErrors: L`Acids and alkalis are hazardous; ammonia vapour irritates.|Wear goggles.|The glass bulb is fragile.|Poor calibration gives systematic error.|Allow readings to settle.`,
    quiz: [
      q("Weak acid with strong base: equivalence pH is", L`Always 7|Below 7|Above 7|Always 1`, 2, "The conjugate base reacts with water."),
      q("Why calibrate the pH meter?", L`To raise concentration|To obtain accurate readings|To move equivalence|To stop neutralisation`, 1, "Known buffers correct the response."),
      q("What is present in the buffer region?", L`Weak acid and conjugate base|Strong acid and strong base only|Water and hydroxide only|Two strong acids`, 0, "Together they resist pH change."),
    ],
  }),
  chem({
    number: 10,
    title: "Preparation of a pure organic solid and test of its purity; preparation of a pure organic liquid",
    specRef: "7405: 3.3.9 Carboxylic acids and derivatives",
    videoId: "KxQDNJjhcn8",
    extraVideos: [
      ...["hMo4k46-qtk", "Dne4ni4NzQ4", "60B7wjm3eEM", "ihdpHqq72E4"].map((videoId, i) => ({ label: `Solid, part ${i + 2}`, videoId })),
      ...["Z_nuybfJp7M", "mp1VogYaCwc", "IBWQgIJ9iuc", "RNx9iRSPg8Q", "LykNJg6cMX8", "ubw3zeIVdZ0"].map((videoId, i) => ({ label: `Liquid, part ${i + 1}`, videoId })),
    ],
    summary: "Make and recrystallise aspirin and check its melting point; separately prepare, separate, dry and distil an organic liquid.",
    variables: {
      independent: L`Not applicable: preparative practical`,
      dependent: L`Yield and purity`,
      control: L`Reagent quantities|Reaction temperature and time`,
    },
    reagents: L`Solid: 2-hydroxybenzoic acid, ethanoic anhydride, acid catalyst, ethanol|Liquid: cyclohexanol, phosphoric acid, sodium chloride solution, anhydrous calcium chloride`,
    observations: L`Aspirin crystallises on cooling|Pure solid melts sharply (aspirin about 135 °C)|Cyclohexene forms a separate layer and decolourises bromine water`,
    apparatus: L`Flask and water bath|Büchner funnel and flask|Melting point apparatus and tubes|Distillation apparatus|Separating funnel|Balance and measuring cylinders|Goggles and gloves`,
    steps: L`Solid: warm the weighed acid with ethanoic anhydride and catalyst.|Cool, add water carefully, chill and filter under reduced pressure.|Dissolve in the minimum hot solvent, filtering hot if insoluble impurities remain.|Cool slowly, then in ice; filter, wash with cold solvent, dry and measure melting point.|Liquid: heat cyclohexanol with phosphoric acid and distil off the product.|Wash the distillate with sodium chloride solution in a separating funnel, venting the tap.|Run off the aqueous layer and add drying agent until the liquid is clear.|Decant and redistil, collecting near the boiling point (cyclohexene about 83 °C).`,
    examinerNotes: L`Choose a solvent that dissolves the product well hot and poorly cold.|Minimum hot solvent improves recovery.|Impurities lower and broaden the melting range.|$\%\ \text{yield} = \dfrac{\text{actual moles}}{\text{theoretical moles}} \times 100$|Reduced pressure filtration is fast and leaves a drier solid.`,
    safetyAndErrors: L`Ethanoic anhydride and concentrated acids are corrosive.|Cyclohexene and ethanol are highly flammable.|Use a fume cupboard as required.|Product is lost in transfers and filtrates.|Wet product gives a poor melting point.|Never ingest laboratory aspirin.`,
    quiz: [
      q("Why use the minimum volume of hot solvent?", L`To maximise recovery on cooling|To raise melting point|To dissolve impurities permanently|To prevent filtration`, 0, "Less product stays dissolved when cold."),
      q("How do impurities affect melting?", L`Raise and sharpen it|Lower and broaden it|No effect|Double it`, 1, "They disrupt the lattice."),
      q("What does an anhydrous salt do?", L`Removes water|Raises boiling point|Speeds reaction|Neutralises the product`, 0, "It acts as a drying agent."),
    ],
  }),
  chem({
    number: 11,
    title: "Carry out simple test-tube reactions to identify transition metal ions in aqueous solution",
    specRef: "7405: 3.2.6 Reactions of ions in aqueous solution",
    videoId: "nN-Jw5Dw-gc",
    extraVideos: [{ label: "Part 2", videoId: "fhfpphAcIJk" }],
    summary: "Identify Fe²⁺, Fe³⁺, Cu²⁺ and Al³⁺ using sodium hydroxide, ammonia and sodium carbonate.",
    variables: {
      independent: L`Metal ion and reagent`,
      dependent: L`Observation`,
      control: L`Volumes and concentrations|Dropwise addition|Clean apparatus`,
    },
    reagents: L`Solutions of Fe²⁺, Fe³⁺, Cu²⁺ and Al³⁺|Sodium hydroxide|Aqueous ammonia|Sodium carbonate`,
    observations: L`Fe²⁺: green precipitate with NaOH or NH₃, insoluble in excess, browns in air; green FeCO₃ with carbonate|Fe³⁺: brown precipitate with NaOH or NH₃, insoluble in excess; brown precipitate and effervescence with carbonate|Cu²⁺: blue precipitate with NaOH, insoluble in excess; with excess NH₃ a deep blue solution; blue-green CuCO₃ with carbonate|Al³⁺: white precipitate, soluble in excess NaOH, insoluble in excess NH₃; white precipitate and effervescence with carbonate`,
    apparatus: L`Test tubes and rack|Dropping pipettes|Goggles and gloves`,
    steps: L`Place a small volume of each solution in labelled tubes.|Add NaOH dropwise and record.|Continue to excess.|Repeat on fresh samples with ammonia, dropwise then excess.|Add sodium carbonate to fresh samples.|Look for effervescence.|Leave the Fe(OH)₂ precipitate and observe again.|Identify the ions.`,
    examinerNotes: L`M³⁺ aqua ions are more acidic than M²⁺ because of higher charge density.|M³⁺ with carbonate gives the hydroxide and CO₂; M²⁺ gives the carbonate.|$\mathrm{[Cu(H_2O)_6]^{2+} + 4NH_3 \rightarrow [Cu(NH_3)_4(H_2O)_2]^{2+} + 4H_2O}$|$\mathrm{Al(H_2O)_3(OH)_3 + OH^- \rightarrow [Al(OH)_4]^- + 3H_2O}$|Aluminium hydroxide is amphoteric.`,
    safetyAndErrors: L`Sodium hydroxide is corrosive.|Ammonia vapour irritates.|Dispose of metal salts as instructed.|Adding too fast hides the first precipitate.|Fe²⁺ solutions oxidise in air.`,
    quiz: [
      q("Fe³⁺ with NaOH gives which precipitate?", L`Green|White|Blue|Brown`, 3, "Iron(III) hydroxide is brown."),
      q("Excess ammonia with Cu²⁺ gives", L`Deep blue solution|Yellow precipitate|Green gas|Colourless solution`, 0, "A copper(II) ammine complex forms."),
      q("Which ion's precipitate dissolves in excess NaOH but not excess NH₃?", L`Fe²⁺|Fe³⁺|Al³⁺|Cu²⁺`, 2, "Aluminium hydroxide is amphoteric."),
    ],
  }),
  chem({
    number: 12,
    title: "Separation of species by thin-layer chromatography",
    specRef: "7405: 3.3.16 Chromatography",
    videoId: "aiLJNwNMTiA",
    summary: "Separate a mixture by TLC and identify components from Rf values.",
    variables: {
      independent: L`Sample`,
      dependent: L`Rf value`,
      control: L`Plate type|Solvent|Temperature|Spot size`,
    },
    reagents: L`Silica TLC plate|Developing solvent such as ethyl ethanoate|Samples and reference compounds`,
    observations: L`Components give separate spots|Colourless spots may be seen under UV`,
    apparatus: L`TLC plate|Chamber with lid|Capillary tubes|Pencil and ruler|UV lamp|Fume cupboard|Goggles and gloves`,
    steps: L`Dissolve samples in a small volume of solvent.|Draw a pencil line about 1 cm from the bottom without scoring the silica.|Mark spaced positions.|Apply small concentrated spots and dry.|Stand the plate in solvent below the line.|Cover and develop.|Remove before the front reaches the top and mark it.|Dry, visualise and calculate Rf values.`,
    examinerNotes: L`$R_f = \dfrac{\text{distance moved by spot}}{\text{distance moved by solvent}}$|Separation depends on the balance between solubility in the mobile phase and retention by the stationary phase.|A lid keeps the chamber saturated with vapour.|Handle plates by the edges.|Compare with references run under the same conditions.`,
    safetyAndErrors: L`Solvents are flammable and irritant.|Never look directly at UV light.|Wear goggles and gloves.|Overloading causes streaks.|A late-marked front gives wrong Rf values.`,
    quiz: [
      q("Why keep the solvent below the baseline?", L`So samples do not dissolve into the reservoir|To raise melting point|To stop evaporation|To make silica non-polar`, 0, "Samples must travel up the plate."),
      q("A common TLC stationary phase is", L`Sodium chloride|Silica gel|Water|Ethanol`, 1, "Silica is polar."),
      q("A larger Rf under identical conditions means", L`Shorter distance|Greater fraction of the solvent distance travelled|Necessarily more polar|Higher boiling point`, 1, "Rf is a distance ratio."),
    ],
  }),
];

export const PRACTICALS_BANK: RequiredPractical[] = [...BIOLOGY, ...CHEMISTRY];

components/RequiredPracticals.tsx

tsx
"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import katex from "katex";
import "katex/dist/katex.min.css";
import { PRACTICALS_BANK, RequiredPractical, Subject } from "../data/practicalsbank";

export interface RequiredPracticalsProps {
  onClose?: () => void;
}

const C = { bg: "#090B10", panel: "#0D1017", line: "#1E2533", text: "#F8FAFC", mute: "#94A3B8" };
const ACCENT: Record<Subject, string> = { Biology: "#38BDF8", Chemistry: "#34D399" };

const card: React.CSSProperties = { background: C.panel, border: `1px solid ${C.line}`, borderRadius: 12, padding: 20, minWidth: 0 };
const heading: React.CSSProperties = { margin: "0 0 12px", fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" };
const button: React.CSSProperties = { background: "transparent", color: C.text, border: `1px solid ${C.line}`, borderRadius: 8, padding: "8px 14px", font: "inherit", fontSize: 13, cursor: "pointer" };
const list: React.CSSProperties = { margin: 0, paddingLeft: 20, display: "grid", gap: 8 };

/* Escapes all non-maths text before it is inserted as HTML. */
function renderRich(source: string): string {
  const maths: string[] = [];
  const held = source.replace(
    /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$([^$\n]+?)\$/g,
    (_m, a, b, c, d) => {
      maths.push(katex.renderToString(a ?? b ?? c ?? d, { throwOnError: false, displayMode: Boolean(a ?? b) }));
      return `@@M${maths.length - 1}@@`;
    }
  );
  return held
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/^#{1,6}\s+(.+)$/gm, "<strong>$1</strong>")
    .replace(/\*\*([^*\n]+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`\n]+?)`/g, "<code>$1</code>")
    .replace(/@@M(\d+)@@/g, (_m, i) => maths[Number(i)] ?? "");
}

function Rich({ text }: { text: string }) {
  return <span dangerouslySetInnerHTML={{ __html: renderRich(text) }} />;
}

function Section({ title, accent, items, ordered }: { title: string; accent: string; items: string[]; ordered?: boolean }) {
  if (!items.length) return null;
  const Tag = ordered ? "ol" : "ul";
  return (
    <section style={card}>
      <h2 style={{ ...heading, color: accent }}>{title}</h2>
      <Tag style={{ ...list, listStyle: ordered ? "decimal" : "disc" }}>
        {items.map((item, i) => (
          <li key={i} style={{ overflowWrap: "anywhere" }}>
            <Rich text={item} />
          </li>
        ))}
      </Tag>
    </section>
  );
}

function Video({ practical }: { practical: RequiredPractical }) {
  const videos = [{ label: practical.extraVideos.length ? "Part 1" : "Video", videoId: practical.videoId }, ...practical.extraVideos];
  if (practical.number === 7 && practical.subject === "Chemistry") videos[0].label = "7a";
  if (practical.number === 10 && practical.subject === "Chemistry") videos[0].label = "Solid, part 1";
  const [index, setIndex] = useState(0);
  const id = videos[index].videoId;
  const frame: React.CSSProperties = { width: "100%", aspectRatio: "16 / 9", borderRadius: 14, border: `1px solid ${C.line}`, background: "#000", display: "block" };

  return (
    <div>
      {id ? (
        <iframe
          key={id}
          style={frame}
          src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
          title={`${practical.code}: ${videos[index].label}`}
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <div style={{ ...frame, background: C.panel, display: "grid", placeItems: "center", color: C.mute }}>
          No video has been added for this practical yet.
        </div>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginTop: 10 }}>
        {videos.length > 1 &&
          videos.map((v, i) => (
            <button key={v.videoId} type="button" aria-pressed={i === index} onClick={() => setIndex(i)} style={{ ...button, padding: "4px 10px", fontSize: 12, borderColor: i === index ? ACCENT[practical.subject] : C.line }}>
              {v.label}
            </button>
          ))}
        {id && (
          <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer" style={{ marginLeft: "auto", color: C.mute, fontSize: 13 }}>
            Open on YouTube ↗
          </a>
        )}
      </div>
    </div>
  );
}

function NotebookIcon({ accent }: { accent: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" stroke={C.text} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <rect x="6" y="3" width="21" height="26" rx="2.5" />
      <path d="M10.5 3v26M4 8h4M4 13h4M4 19h4M4 24h4" />
      <path d="M16.5 10h5M17.5 10v5L14.5 21.2a1 1 0 0 0 .9 1.5h7.2a1 1 0 0 0 .9-1.5L20.5 15v-5" stroke={accent} />
      <path d="M16.2 19h5.6" stroke={accent} />
    </svg>
  );
}

function LabSheet({ practical, onClose }: { practical: RequiredPractical; onClose: () => void }) {
  const key = `mobic_lab_notes_${practical.id}`;
  const [notes, setNotes] = useState(() => {
    try {
      return window.localStorage.getItem(key) ?? "";
    } catch {
      return "";
    }
  });
  const [saved, setSaved] = useState(true);
  const area = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    area.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(560, el.scrollHeight)}px`;
  }, [notes]);

  const update = (value: string) => {
    setNotes(value);
    try {
      window.localStorage.setItem(key, value);
      setSaved(true);
    } catch {
      setSaved(false);
    }
  };

  const css = `
    .mrp-overlay{position:fixed;inset:0;z-index:2147483000;overflow:auto;background:rgba(3,5,9,.82);padding:24px 12px;animation:mrp-fade .2s ease}
    .mrp-sheet{max-width:794px;margin:0 auto;background:#fff;color:#0F172A;border-radius:6px;padding:24px 24px 40px 72px;font-family:ui-sans-serif,system-ui,sans-serif;
      background-image:linear-gradient(90deg,transparent 55px,#EF4444 55px,#EF4444 56px,transparent 56px);animation:mrp-rise .25s ease}
    .mrp-lines{width:100%;box-sizing:border-box;border:0;outline:0;resize:none;overflow:hidden;padding:0;margin:0;color:#0F172A;font:15px/28px ui-sans-serif,system-ui,sans-serif;
      background:repeating-linear-gradient(#fff 0,#fff 27px,#CBD5E1 27px,#CBD5E1 28px)}
    .mrp-print-text{display:none;white-space:pre-wrap;overflow-wrap:anywhere}
    @keyframes mrp-fade{from{opacity:0}}
    @keyframes mrp-rise{from{transform:translateY(12px);opacity:0}}
    @media (prefers-reduced-motion:reduce){.mrp-overlay,.mrp-sheet{animation:none}}
    @media print{
      @page{size:A4;margin:12mm}
      html,body{background:#fff!important;height:auto!important;min-height:0!important;overflow:visible!important;margin:0!important;padding:0!important}
      body>*:not(.mrp-overlay){display:none!important}
      .mrp-overlay{position:static!important;background:#fff!important;padding:0!important;overflow:visible!important;animation:none!important}
      .mrp-sheet{max-width:none!important;border-radius:0!important;animation:none!important;padding-top:0!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
      .mrp-no-print,textarea.mrp-lines{display:none!important}
      .mrp-print-text{display:block!important;min-height:896px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    }`;

  return createPortal(
    <div className="mrp-overlay" role="dialog" aria-modal="true" aria-label={`Lab notebook for ${practical.code}`}>
      <style>{css}</style>
      <div className="mrp-sheet">
        <div className="mrp-no-print" style={{ display: "flex", gap: 8, justifyContent: "flex-end", alignItems: "center", flexWrap: "wrap", marginBottom: 16 }}>
          <span style={{ marginRight: "auto", fontSize: 12, color: saved ? "#475569" : "#B91C1C" }}>
            {saved ? "Saved on this device as you type" : "Could not save: print or copy your notes"}
          </span>
          <button type="button" style={{ ...button, color: "#0F172A", borderColor: "#CBD5E1" }} onClick={() => window.print()}>Print Notes</button>
          <button type="button" style={{ ...button, color: "#0F172A", borderColor: "#CBD5E1" }} onClick={onClose}>Close</button>
        </div>
        <div style={{ borderBottom: "2px solid #0F172A", paddingBottom: 10, marginBottom: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em" }}>{practical.code} · LAB NOTEBOOK</div>
          <div style={{ fontSize: 17, fontWeight: 600, marginTop: 4 }}>{practical.title}</div>
        </div>
        <textarea ref={area} className="mrp-lines" aria-label="Lab notes" placeholder="Write your method, results and observations here." value={notes} onChange={(e) => update(e.target.value)} />
        <div className="mrp-lines mrp-print-text">{notes}</div>
      </div>
    </div>,
    document.body
  );
}

function ExamCheck({ practical }: { practical: RequiredPractical }) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const accent = ACCENT[practical.subject];
  return (
    <section style={card}>
      <h2 style={{ ...heading, color: accent }}>3-Question Exam Check</h2>
      {practical.quiz.map((item, qi) => {
        const choice = picked[qi];
        const done = choice !== undefined;
        return (
          <div key={qi} style={{ marginTop: qi ? 24 : 0 }}>
            <p style={{ margin: "0 0 10px", fontWeight: 600 }}>{qi + 1}. <Rich text={item.question} /></p>
            <div style={{ display: "grid", gap: 8 }}>
              {item.options.map((option, oi) => {
                const right = done && oi === item.correctIndex;
                const wrong = done && oi === choice && !right;
                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={done}
                    aria-pressed={choice === oi}
                    onClick={() => setPicked((p) => ({ ...p, [qi]: oi }))}
                    style={{ ...button, textAlign: "left", cursor: done ? "default" : "pointer", borderColor: right ? "#34D399" : wrong ? "#F87171" : C.line }}
                  >
                    <strong style={{ marginRight: 10, color: C.mute }}>{"ABCD"[oi]}</strong>
                    <Rich text={option} />
                    {right && <span style={{ float: "right", color: "#34D399" }}>Correct</span>}
                    {wrong && <span style={{ float: "right", color: "#F87171" }}>Your answer</span>}
                  </button>
                );
              })}
            </div>
            {done && (
              <p aria-live="polite" style={{ margin: "10px 0 0", color: C.mute }}>
                <Rich text={item.explanation} />
              </p>
            )}
          </div>
        );
      })}
      {Object.keys(picked).length > 0 && (
        <button type="button" style={{ ...button, marginTop: 20 }} onClick={() => setPicked({})}>Reset answers</button>
      )}
    </section>
  );
}

interface Exchange {
  question: string;
  answer: string;
  error?: boolean;
}

function AskAI({ practical }: { practical: RequiredPractical }) {
  const [input, setInput] = useState("");
  const [log, setLog] = useState<Exchange[]>([]);
  const [busy, setBusy] = useState(false);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  const send = async () => {
    const question = input.trim();
    if (!question || busy) return;
    setBusy(true);
    setInput("");
    controller.current = new AbortController();
    const content = [
      `AQA A-level ${practical.subject} ${practical.code}: ${practical.title}`,
      `Method:\n${practical.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}`,
      `Examiner notes:\n${practical.examinerNotes.map((n) => `- ${n}`).join("\n")}`,
      `Student question: ${question}`,
    ].join("\n\n");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [{ role: "user", content }], subject: practical.subject }),
        signal: controller.current.signal,
      });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const raw = await res.text();
      let answer = raw;
      try {
        const data = JSON.parse(raw);
        if (typeof data === "string") answer = data;
        else answer = [data?.reply, data?.answer, data?.text].find((v) => typeof v === "string") ?? "";
      } catch {
        /* plain-text response */
      }
      if (!answer.trim()) throw new Error("Empty response");
      setLog((l) => [...l, { question, answer }]);
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setLog((l) => [...l, { question, answer: "The answer could not be loaded. Please try again.", error: true }]);
      setInput((current) => current || question);
    }
    setBusy(false);
  };

  return (
    <section style={card}>
      <h2 style={{ ...heading, color: ACCENT[practical.subject] }}>Ask AI About This Practical</h2>
      <div aria-live="polite">
        {log.map((x, i) => (
          <div key={i} style={{ marginBottom: 16 }}>
            <p style={{ margin: "0 0 8px", color: C.mute, whiteSpace: "pre-wrap" }}>{x.question}</p>
            <div style={{ background: C.bg, border: `1px solid ${C.line}`, borderRadius: 10, padding: 16, whiteSpace: "pre-wrap", overflowWrap: "anywhere", overflowX: "auto", color: x.error ? "#FCA5A5" : C.text }}>
              <Rich text={x.answer} />
            </div>
          </div>
        ))}
        {busy && <p style={{ color: C.mute }}>Thinking…</p>}
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "flex-end", background: C.bg, border: `1px solid ${C.line}`, borderRadius: 14, padding: 8 }}>
        <textarea
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send();
            }
          }}
          aria-label="Question about this practical"
          placeholder={`Ask about ${practical.code}…`}
          style={{ flex: 1, minWidth: 0, background: "transparent", border: 0, color: C.text, font: "inherit", resize: "none", padding: 8 }}
        />
        <button type="button" onClick={send} disabled={busy || !input.trim()} style={{ ...button, background: C.text, color: C.bg, opacity: busy || !input.trim() ? 0.4 : 1 }}>
          Send
        </button>
      </div>
    </section>
  );
}

function PracticalView({ practical }: { practical: RequiredPractical }) {
  const accent = ACCENT[practical.subject];
  const [open, setOpen] = useState(false);
  const close = React.useCallback(() => setOpen(false), []);
  const grid: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))", gap: 16 };
  const { variables: v } = practical;

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: "24px 16px 112px", display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 16 }}>
      <header>
        <div style={{ color: accent, fontSize: 12, fontWeight: 600, letterSpacing: "0.08em" }}>{practical.code} · {practical.specRef}</div>
        <h1 style={{ margin: "6px 0 0", fontSize: 24, lineHeight: 1.3, fontWeight: 600 }}>{practical.title}</h1>
      </header>
      <Video practical={practical} />
      <section style={card}>
        <h2 style={{ ...heading, color: accent }}>Summary</h2>
        <p style={{ margin: 0 }}><Rich text={practical.summary} /></p>
      </section>
      <div style={grid}>
        <Section title="Independent variable" accent={accent} items={v.independent} />
        <Section title="Dependent variable" accent={accent} items={v.dependent} />
        <Section title="Control variables" accent={accent} items={v.control} />
      </div>
      <Section title="Key reagents" accent={accent} items={practical.reagents} />
      <Section title="Key observations" accent={accent} items={practical.observations} />
      <Section title="Apparatus" accent={accent} items={practical.apparatus} />
      <Section title="Step-by-step method" accent={accent} items={practical.steps} ordered />
      <Section title="AQA examiner mark-scheme notes" accent={accent} items={practical.examinerNotes} />
      <Section title="Safety and sources of error" accent={accent} items={practical.safetyAndErrors} />
      <ExamCheck practical={practical} />
      <AskAI practical={practical} />
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{ ...button, position: "fixed", right: 20, bottom: 20, zIndex: 30, display: "flex", alignItems: "center", gap: 10, background: C.panel, borderColor: accent, borderRadius: 14, padding: "10px 16px", boxShadow: "0 8px 24px rgba(0,0,0,.45)" }}
      >
        <NotebookIcon accent={accent} />
        Lab Notebook
      </button>
      {open && <LabSheet practical={practical} onClose={close} />}
    </main>
  );
}

export default function RequiredPracticals({ onClose }: RequiredPracticalsProps) {
  const [subject, setSubject] = useState<Subject>("Biology");
  const [number, setNumber] = useState(1);
  const root = useRef<HTMLDivElement>(null);
  const items = PRACTICALS_BANK.filter((p) => p.subject === subject);
  const practical = items.find((p) => p.number === number) ?? items[0];

  useEffect(() => {
    root.current?.scrollTo({ top: 0 });
  }, [practical.id]);

  return (
    <div ref={root} className="mrp-root" style={{ height: "100%", overflowY: "auto", background: C.bg, color: C.text, fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif", fontSize: 14, lineHeight: 1.65 }}>
      <style>{`
        .mrp-root *{box-sizing:border-box}
        .mrp-root button:focus-visible,.mrp-root a:focus-visible,.mrp-root textarea:focus-visible{outline:2px solid ${ACCENT[subject]};outline-offset:2px}
        .mrp-root .katex-display{overflow-x:auto;overflow-y:hidden}
      `}</style>
      <nav style={{ position: "sticky", top: 0, zIndex: 20, background: C.bg, borderBottom: `1px solid ${C.line}`, padding: "12px 16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <button type="button" style={button} onClick={() => onClose?.()}>← Back to Chat</button>
          <div style={{ display: "flex", gap: 6 }}>
            {(["Biology", "Chemistry"] as Subject[]).map((s) => (
              <button key={s} type="button" aria-pressed={s === subject} onClick={() => { setSubject(s); setNumber(1); }} style={{ ...button, borderColor: s === subject ? ACCENT[s] : C.line, color: s === subject ? ACCENT[s] : C.mute }}>
                {s} (12)
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, overflowX: "auto", marginTop: 12, paddingBottom: 6 }}>
          {items.map((p) => {
            const active = p.id === practical.id;
            return (
              <button key={p.id} type="button" title={p.title} aria-current={active ? "page" : undefined} onClick={() => setNumber(p.number)} style={{ ...button, flex: "0 0 auto", width: 210, textAlign: "left", borderColor: active ? ACCENT[subject] : C.line, background: active ? C.panel : "transparent" }}>
                <span style={{ display: "block", fontSize: 11, fontWeight: 700, color: ACCENT[subject] }}>RP{p.number} · {p.code}</span>
                <span style={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", color: active ? C.text : C.mute }}>{p.title}</span>
              </button>
            );
          })}
        </div>
      </nav>
      <PracticalView key={practical.id} practical={practical} />
    </div>
  );
}
