export const goals = [
  {"id":"01","pillar":"history","indicator":"1.2.1","related":10,"zh":"无贫穷","en":"No Poverty","fr":"Pas de pauvreté","de":"Keine Armut"},
  {"id":"02","pillar":"history","indicator":"2.4.1","related":6,"zh":"零饥饿","en":"Zero Hunger","fr":"Faim zéro","de":"Kein Hunger"},
  {"id":"03","pillar":"history","indicator":"3.9.1","related":11,"zh":"良好健康与福祉","en":"Good Health and Well-being","fr":"Bonne santé et bien-être","de":"Gesundheit und Wohlergehen"},
  {"id":"04","pillar":"history","indicator":"4.3.1","related":17,"zh":"优质教育","en":"Quality Education","fr":"Éducation de qualité","de":"Hochwertige Bildung"},
  {"id":"05","pillar":"horizon","indicator":"5.5.2","related":8,"zh":"性别平等","en":"Gender Equality","fr":"Égalité entre les sexes","de":"Geschlechtergleichheit"},
  {"id":"06","pillar":"history","indicator":"6.4.2","related":2,"zh":"清洁饮水和卫生设施","en":"Clean Water and Sanitation","fr":"Eau propre et assainissement","de":"Sauberes Wasser und Sanitärversorgung"},
  {"id":"07","pillar":"hedge","indicator":"7.1.1","related":13,"zh":"经济适用的清洁能源","en":"Affordable and Clean Energy","fr":"Énergie propre et d’un coût abordable","de":"Bezahlbare und saubere Energie"},
  {"id":"08","pillar":"hedge","indicator":"8.5.2","related":5,"zh":"体面工作和经济增长","en":"Decent Work and Economic Growth","fr":"Travail décent et croissance économique","de":"Menschenwürdige Arbeit und Wirtschaftswachstum"},
  {"id":"09","pillar":"hedge","indicator":"9.5.1","related":4,"zh":"产业、创新和基础设施","en":"Industry, Innovation and Infrastructure","fr":"Industrie, innovation et infrastructure","de":"Industrie, Innovation und Infrastruktur"},
  {"id":"10","pillar":"horizon","indicator":"10.2.1","related":1,"zh":"减少不平等","en":"Reduced Inequalities","fr":"Inégalités réduites","de":"Weniger Ungleichheiten"},
  {"id":"11","pillar":"hedge","indicator":"11.2.1","related":3,"zh":"可持续城市和社区","en":"Sustainable Cities and Communities","fr":"Villes et communautés durables","de":"Nachhaltige Städte und Gemeinden"},
  {"id":"12","pillar":"hedge","indicator":"12.5.1","related":15,"zh":"负责任消费和生产","en":"Responsible Consumption and Production","fr":"Consommation et production responsables","de":"Nachhaltige Konsum- und Produktionsmuster"},
  {"id":"13","pillar":"horizon","indicator":"13.2.2","related":7,"zh":"气候行动","en":"Climate Action","fr":"Mesures relatives à la lutte contre les changements climatiques","de":"Maßnahmen zum Klimaschutz"},
  {"id":"14","pillar":"horizon","indicator":"14.1.1","related":6,"zh":"水下生物","en":"Life Below Water","fr":"Vie aquatique","de":"Leben unter Wasser"},
  {"id":"15","pillar":"horizon","indicator":"15.3.1","related":12,"zh":"陆地生物","en":"Life on Land","fr":"Vie terrestre","de":"Leben an Land"},
  {"id":"16","pillar":"horizon","indicator":"16.10.2","related":17,"zh":"和平、正义与强大机构","en":"Peace, Justice and Strong Institutions","fr":"Paix, justice et institutions efficaces","de":"Frieden, Gerechtigkeit und starke Institutionen"},
  {"id":"17","pillar":"horizon","indicator":"17.7.1","related":4,"zh":"促进目标实现的伙伴关系","en":"Partnerships for the Goals","fr":"Partenariats pour la réalisation des objectifs","de":"Partnerschaften zur Erreichung der Ziele"}
].map(goal => ({
  ...goal,
  href: `/dev/sdg/${Number(goal.id)}.html`,
  metadata: `https://unstats.un.org/sdgs/metadata/files/Metadata-${goal.indicator.split(".").map(part => part.padStart(2, "0")).join("-")}.pdf`
}));
