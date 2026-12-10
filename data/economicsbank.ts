/*
 * Edexcel A-Level Economics A (9EC0) practice bank.
 * DRAFT, REVIEW BEFORE RELEASE
 * - Drafted from the published specification; not copied from past papers or official mark schemes.
 * - Have an Economics teacher check each answer, the AO split and the levels-of-response descriptors for 8 and 12 mark questions.
 */

import type { ExamQuestion } from "./biologybank";

export const ECONOMICS_BANK: ExamQuestion[] = [
  {
    id: "econ-01",
    subject: "economics",
    year: 12,
    topic: "Theme 1: Introduction to markets and market failure",
    marks: 2,
    question: "Define opportunity cost. [2 marks]",
    modelAnswer: "The value of the next best alternative that is given up when a choice is made.",
    markScheme: [
      "The **next best alternative** (1).",
      "That is **forgone / given up** when making a choice (1)."
    ]
  },
  {
    id: "econ-02",
    subject: "economics",
    year: 12,
    topic: "Theme 1: Introduction to markets and market failure",
    marks: 4,
    question: "The price of a good rises from $\\pounds5$ to $\\pounds6$ and the quantity demanded falls from $200$ to $160$ units. Calculate the price elasticity of demand and state what it shows. [4 marks]",
    modelAnswer: "$\\%\\Delta Q_d=\\frac{160-200}{200}\\times100=-20\\%$ and $\\%\\Delta P=\\frac{6-5}{5}\\times100=20\\%$. $\\mathrm{PED}=\\frac{-20}{20}=-1.0$, so demand is unit elastic.",
    markScheme: [
      "$\\%\\Delta Q_d=-20\\%$ (1).",
      "$\\%\\Delta P=+20\\%$ (1).",
      "$\\mathrm{PED}=\\frac{\\%\\Delta Q_d}{\\%\\Delta P}=-1.0$ (1).",
      "Demand is **unit elastic**: the percentage change in quantity equals the percentage change in price (1)."
    ]
  },
  {
    id: "econ-03",
    subject: "economics",
    year: 12,
    topic: "Theme 1: Introduction to markets and market failure",
    marks: 3,
    question: "A household's income rises by $10\\%$ and its demand for restaurant meals rises by $15\\%$. Calculate the income elasticity of demand and state what it shows about restaurant meals. [3 marks]",
    modelAnswer: "$\\mathrm{YED}=\\frac{15}{10}=+1.5$. It is positive, so restaurant meals are a normal good, and greater than $1$, so demand is income elastic (a luxury).",
    markScheme: [
      "$\\mathrm{YED}=\\frac{\\%\\Delta Q_d}{\\%\\Delta Y}=\\frac{15}{10}$ (1).",
      "$+1.5$ (1).",
      "Positive: a **normal good**, and income elastic since $>1$ (1)."
    ]
  },
  {
    id: "econ-04",
    subject: "economics",
    year: 12,
    topic: "Theme 1: Introduction to markets and market failure",
    marks: 4,
    question: "Explain how a government subsidy paid to producers of a good affects its market price and quantity. [4 marks]",
    modelAnswer: "A subsidy lowers producers' costs, so supply shifts to the right. The equilibrium price falls and the equilibrium quantity rises.",
    markScheme: [
      "The subsidy **lowers the cost of production** (AO1/AO2) (1).",
      "Supply shifts to the **right** at every price (1).",
      "There is excess supply at the old price, so the equilibrium price **falls** (1).",
      "Quantity demanded **extends** and equilibrium quantity **rises** (1)."
    ]
  },
  {
    id: "econ-05",
    subject: "economics",
    year: 12,
    topic: "Theme 1: Introduction to markets and market failure",
    marks: 2,
    question: "Define a public good. [2 marks]",
    modelAnswer: "A good that is non-excludable and non-rival.",
    markScheme: [
      "**Non-excludable**: people cannot be prevented from using it (1).",
      "**Non-rival**: one person's use does not reduce its availability to others (1)."
    ]
  },
  {
    id: "econ-06",
    subject: "economics",
    year: 12,
    topic: "Theme 1: Introduction to markets and market failure",
    marks: 6,
    question: "Explain how negative externalities of consumption, such as smoking, can lead to market failure. [6 marks]",
    modelAnswer: "Consumers weigh only the private benefit and private cost, so they consume where marginal private benefit equals marginal private cost. Smoking imposes external costs on third parties (health costs, passive smoking, NHS spending), so social cost exceeds private cost. The market quantity is therefore higher than the social optimum, there is overconsumption, and a welfare loss results.",
    markScheme: [
      "Identifies a negative externality of consumption, e.g. passive smoking or NHS costs (1).",
      "Consumers ignore the external cost / consider only **private** costs and benefits (1).",
      "**Marginal social cost is greater than marginal private cost** (1).",
      "The market produces and consumes at where private costs equal private benefits, which is **above** the social optimum (1).",
      "**Overconsumption** / over-allocation of resources (1).",
      "There is a **welfare loss** (deadweight loss), so resources are misallocated: market failure (1)."
    ]
  },
  {
    id: "econ-07",
    subject: "economics",
    year: 12,
    topic: "Theme 1: Introduction to markets and market failure",
    marks: 8,
    question: "Evaluate whether a tax on sugary drinks is the best way to reduce their consumption. [8 marks]",
    modelAnswer: "A tax raises the price of sugary drinks and shifts supply to the left, reducing quantity, and raises revenue. However, if demand is price inelastic the fall in consumption may be small, the tax is regressive, and producers may absorb it. Alternatives include education campaigns, advertising bans or regulation. Overall, the tax is most effective when combined with other measures, depending on the PED and the size of the tax.",
    markScheme: [
      "**Level 3 (6-8 marks)**: Developed chains of reasoning (AO3) applied to the context (AO2), balanced evaluation that weighs the arguments (AO4) and a justified judgement.",
      "**Level 2 (3-5 marks)**: Some application and analysis with at least one developed chain of reasoning; evaluation is limited or unsupported.",
      "**Level 1 (1-2 marks)**: Isolated knowledge or description with little or no analysis.",
      "Indicative content: tax raises price and shifts supply left; effectiveness depends on **PED**; regressive impact on low-income households; revenue could fund health spending; alternatives such as education, labelling, regulation or bans; time lags and behaviour change; **judgement** on whether a tax alone is best."
    ]
  },
  {
    id: "econ-08",
    subject: "economics",
    year: 12,
    topic: "Theme 2: The UK economy, performance and policies",
    marks: 2,
    question: "Define inflation. [2 marks]",
    modelAnswer: "A sustained rise in the general price level over time.",
    markScheme: [
      "A **sustained / continuing** rise (1).",
      "In the **general price level** (average prices), over a period of time (1)."
    ]
  },
  {
    id: "econ-09",
    subject: "economics",
    year: 12,
    topic: "Theme 2: The UK economy, performance and policies",
    marks: 4,
    question: "Nominal GDP rises from $\\pounds2000$ billion to $\\pounds2100$ billion while the price index rises from $100$ to $103$. Calculate the percentage growth in real GDP. [4 marks]",
    modelAnswer: "Real GDP in the second year is $\\frac{2100}{103}\\times100=\\pounds2038.8$ billion. The growth is $\\frac{2038.8-2000}{2000}\\times100=1.9\\%$.",
    markScheme: [
      "Real GDP $=\\frac{\\text{nominal GDP}}{\\text{price index}}\\times100$ (1).",
      "$\\frac{2100}{103}\\times100=2038.8$ (1).",
      "Growth $=\\frac{2038.8-2000}{2000}$ (1).",
      "$1.9\\%$ (1)."
    ]
  },
  {
    id: "econ-10",
    subject: "economics",
    year: 12,
    topic: "Theme 2: The UK economy, performance and policies",
    marks: 4,
    question: "Explain how an increase in the Bank of England's interest rate may reduce inflation. [4 marks]",
    modelAnswer: "Higher interest rates make borrowing more expensive and saving more attractive, so consumption and investment fall. Aggregate demand falls, reducing demand-pull inflationary pressure. A higher exchange rate may also lower import prices.",
    markScheme: [
      "Higher interest rates increase the **cost of borrowing** and the reward for saving (1).",
      "**Consumption and investment fall** (1).",
      "**Aggregate demand** falls / shifts left (1).",
      "This reduces **demand-pull pressure**, so the price level rises more slowly (1)."
    ]
  },
  {
    id: "econ-11",
    subject: "economics",
    year: 12,
    topic: "Theme 2: The UK economy, performance and policies",
    marks: 2,
    question: "In an economy the labour force is $33.0$ million and $1.5$ million are unemployed. Calculate the unemployment rate. [2 marks]",
    modelAnswer: "$\\frac{1.5}{33.0}\\times100=4.5\\%$.",
    markScheme: [
      "$\\frac{1.5}{33.0}\\times100$ (1).",
      "$4.5\\%$ (1)."
    ]
  },
  {
    id: "econ-12",
    subject: "economics",
    year: 12,
    topic: "Theme 2: The UK economy, performance and policies",
    marks: 4,
    question: "Explain two effects of an appreciation of the exchange rate on a country's trade. [4 marks]",
    modelAnswer: "Exports become more expensive in foreign currency, so demand for exports falls. Imports become cheaper, so the quantity of imports rises, which may worsen the trade balance depending on price elasticities.",
    markScheme: [
      "Exports become **more expensive** for foreign buyers (1).",
      "The quantity of exports demanded falls (1).",
      "Imports become **cheaper** in domestic currency (1).",
      "The quantity of imports rises, so the trade balance may worsen (depending on PED) (1)."
    ]
  },
  {
    id: "econ-13",
    subject: "economics",
    year: 12,
    topic: "Theme 2: The UK economy, performance and policies",
    marks: 3,
    question: "The marginal propensity to consume is $0.75$. Calculate the multiplier and the total change in national income from an injection of $\\pounds5$ billion. [3 marks]",
    modelAnswer: "$k=\\frac{1}{1-\\mathrm{MPC}}=\\frac{1}{0.25}=4$. The total change is $4\\times\\pounds5\\text{ bn}=\\pounds20\\text{ bn}$.",
    markScheme: [
      "$k=\\frac{1}{1-\\mathrm{MPC}}$ (1).",
      "$k=4$ (1).",
      "$\\pounds20$ billion (1)."
    ]
  },
  {
    id: "econ-14",
    subject: "economics",
    year: 13,
    topic: "Theme 2: The UK economy, performance and policies",
    marks: 12,
    question: "Evaluate the use of fiscal policy rather than monetary policy to reduce unemployment in the UK. [12 marks]",
    modelAnswer: "Expansionary fiscal policy (higher government spending or lower taxes) raises aggregate demand directly and can be targeted, with a multiplier effect, but it increases the budget deficit and government debt, has time lags and may crowd out private investment. Monetary policy lowers interest rates, which encourages borrowing and investment, but it works with lags, may be ineffective if confidence is low or rates are near zero, and may cause inflation. Judgement depends on the type of unemployment, the size of the output gap and the state of public finances.",
    markScheme: [
      "**Level 4 (10-12 marks)**: Well-developed analysis in context (AO2/AO3) of **both** sides, with evaluation (AO4) that weighs the arguments, for example short-run versus long-run or size of effect, and a supported judgement.",
      "**Level 3 (7-9 marks)**: Developed analysis of at least one side with some balanced evaluation; judgement may be partial.",
      "**Level 2 (4-6 marks)**: Some analysis with partial application; evaluation is assertion rather than reasoned.",
      "**Level 1 (1-3 marks)**: Knowledge of relevant terms with little or no analysis.",
      "Indicative content: **fiscal** (spending, taxes, multiplier, targeting, deficit, crowding out, time lags); **monetary** (interest rates, quantitative easing, transmission, effectiveness near the lower bound); type of unemployment (cyclical vs structural, supply-side policies); **judgement** on which is more appropriate in the circumstances."
    ]
  },
  {
    id: "econ-15",
    subject: "economics",
    year: 13,
    topic: "Theme 3: Business behaviour and the labour market",
    marks: 3,
    question: "A firm sells $500$ units at $\\pounds12$ each. Its average cost is $\\pounds9$ per unit. Calculate the firm's total revenue and its profit. [3 marks]",
    modelAnswer: "Total revenue $=500\\times12=\\pounds6000$. Total cost $=500\\times9=\\pounds4500$. Profit $=6000-4500=\\pounds1500$.",
    markScheme: [
      "$\\mathrm{TR}=500\\times12=\\pounds6000$ (1).",
      "$\\mathrm{TC}=500\\times9=\\pounds4500$ (1).",
      "Profit $=\\pounds1500$ (1)."
    ]
  },
  {
    id: "econ-16",
    subject: "economics",
    year: 13,
    topic: "Theme 3: Business behaviour and the labour market",
    marks: 4,
    question: "Explain how economies of scale can lead to lower average costs for a firm. [4 marks]",
    modelAnswer: "As output rises, fixed costs are spread over more units, and the firm may gain bulk-buying discounts and use specialised machinery, so average cost falls.",
    markScheme: [
      "Output increases as the firm **expands** (1).",
      "Examples: fixed costs spread / bulk-buying / specialisation / technical economies (1).",
      "Total costs rise by a smaller proportion than output (1).",
      "So **long-run average cost falls** (1)."
    ]
  },
  {
    id: "econ-17",
    subject: "economics",
    year: 13,
    topic: "Theme 3: Business behaviour and the labour market",
    marks: 2,
    question: "In a market the largest four firms have market shares of $30\\%$, $25\\%$, $15\\%$ and $10\\%$. Calculate the four-firm concentration ratio and state what it suggests about the market. [2 marks]",
    modelAnswer: "$30+25+15+10=80\\%$. The market is highly concentrated, which is typical of an oligopoly.",
    markScheme: [
      "$80\\%$ (1).",
      "Highly concentrated / **oligopoly** (1)."
    ]
  },
  {
    id: "econ-18",
    subject: "economics",
    year: 13,
    topic: "Theme 3: Business behaviour and the labour market",
    marks: 4,
    question: "Explain two features of an oligopoly market. [4 marks]",
    modelAnswer: "A few large firms dominate the market, and there are high barriers to entry. Firms are interdependent, so one firm's decisions affect the others, and there is often non-price competition such as branding.",
    markScheme: [
      "A few large firms dominate (high concentration ratio) (1).",
      "Explained, for example a large combined market share gives market power (1).",
      "**Interdependence** / barriers to entry / non-price competition (1).",
      "Explained in context, for example firms must consider rivals' reactions to price changes (1)."
    ]
  },
  {
    id: "econ-19",
    subject: "economics",
    year: 13,
    topic: "Theme 3: Business behaviour and the labour market",
    marks: 4,
    question: "Explain how the introduction of a national minimum wage above the equilibrium wage may affect employment. [4 marks]",
    modelAnswer: "At a wage above equilibrium, the quantity of labour supplied exceeds the quantity demanded, so firms may reduce their workforce to cut costs, causing unemployment. The effect may be small if demand for labour is inelastic or if the employer has monopsony power.",
    markScheme: [
      "Minimum wage is set **above the equilibrium wage** (1).",
      "Quantity of labour supplied **exceeds** quantity demanded (1).",
      "Firms' costs rise so they may **cut employment** (real-wage / classical unemployment) (1).",
      "The effect depends on **elasticity** of labour demand; with a monopsony employer employment may not fall (1)."
    ]
  },
  {
    id: "econ-20",
    subject: "economics",
    year: 13,
    topic: "Theme 3: Business behaviour and the labour market",
    marks: 2,
    question: "Define productivity. [2 marks]",
    modelAnswer: "Output per worker (or per unit of input) in a given time period.",
    markScheme: [
      "**Output** per unit of input (1).",
      "E.g. per worker / per hour in a given time period (1)."
    ]
  },
  {
    id: "econ-21",
    subject: "economics",
    year: 13,
    topic: "Theme 4: A global perspective",
    marks: 4,
    question: "Explain how the principle of comparative advantage can lead to gains from trade. [4 marks]",
    modelAnswer: "A country has a comparative advantage when it can produce a good at a lower opportunity cost than another. If each specialises in the goods where it has a comparative advantage and trades, total world output rises and both can consume more.",
    markScheme: [
      "Comparative advantage: a **lower opportunity cost** of producing a good (1).",
      "Countries **specialise** in the goods where they have this advantage (1).",
      "Total output / efficiency rises (1).",
      "Trade allows consumption beyond the production possibility frontier / mutual gains (1)."
    ]
  },
  {
    id: "econ-22",
    subject: "economics",
    year: 13,
    topic: "Theme 4: A global perspective",
    marks: 3,
    question: "A country's export price index is $120$ and its import price index is $100$. Calculate its terms of trade and state what this shows. [3 marks]",
    modelAnswer: "$\\text{Terms of trade}=\\frac{\\text{export price index}}{\\text{import price index}}\\times100=\\frac{120}{100}\\times100=120$. An index above $100$ means export prices have risen relative to import prices, an improvement.",
    markScheme: [
      "$\\frac{\\text{export price index}}{\\text{import price index}}\\times100$ (1).",
      "$120$ (1).",
      "Improvement: each unit of exports now buys more imports (1)."
    ]
  },
  {
    id: "econ-23",
    subject: "economics",
    year: 13,
    topic: "Theme 4: A global perspective",
    marks: 2,
    question: "State two factors that can cause a country's exchange rate to appreciate. [2 marks]",
    modelAnswer: "For example, an increase in interest rates attracting foreign investment, or an increase in demand for the country's exports.",
    markScheme: [
      "Any two from: higher **interest rates** (hot money inflows); increased **demand for exports**; increased foreign direct investment; speculation; falling relative inflation; central-bank intervention (1 each)."
    ]
  },
  {
    id: "econ-24",
    subject: "economics",
    year: 13,
    topic: "Theme 4: A global perspective",
    marks: 8,
    question: "Evaluate the view that globalisation has benefited developing countries. [8 marks]",
    modelAnswer: "Globalisation can raise growth through trade, foreign direct investment and technology transfer, creating jobs and lowering prices. However, gains may be unevenly shared, workers may be exploited, countries can become over-dependent on a few exports, and environmental damage can result. The benefits depend on the country's institutions and the type of trade.",
    markScheme: [
      "**Level 3 (6-8 marks)**: Developed chains of reasoning (AO3) applied to the context (AO2), balanced evaluation that weighs the arguments (AO4) and a justified judgement.",
      "**Level 2 (3-5 marks)**: Some application and analysis with at least one developed chain of reasoning; evaluation is limited or unsupported.",
      "**Level 1 (1-2 marks)**: Isolated knowledge or description with little or no analysis.",
      "Indicative content: trade, FDI, technology transfer, employment and incomes, access to markets; **against**: inequality, exploitation, over-specialisation and volatile commodity prices, environmental costs, loss of local industries; depends on **institutions** and the country; **judgement** on net benefit."
    ]
  },
];
