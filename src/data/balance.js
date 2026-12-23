// Liczby rozgrywki: życia, progi XP, tempo fal, limity ulepszeń.
// Odległości w pikselach świata, czas w sekundach.
export const balance = {
  // Ile pikseli świata widać mniej więcej na krótszym boku ekranu.
  viewShortSide: 270,

  // Wygrana po tylu sekundach
  roundTime: 300,

  // Kubek
  playerSpeed: 140,
  playerHitRadius: 12, // trochę mniej niż grafika, na korzyść gracza
  lives: 3,
  invulnerableTime: 1,

  // Ziarna kawy
  shotInterval: 0.6,
  bulletSpeed: 320,
  bulletSize: 12, // tyle co grafika ziarna
  bulletDamage: 1,
  maxBullets: 60,

  // Commity (XP): pierwszy poziom za firstLevelXp, każdy następny o extraLevelXp więcej
  firstLevelXp: 5,
  extraLevelXp: 4,
  commitPickupRadius: 48,
  commitSpeed: 300,
  maxCommits: 200,

  // Ulepszenia
  espressoSpeedup: 0.15,
  espressoMaxLevel: 5,
  latteMaxLevel: 3, // warstwy tarczy naraz, zużytą można odnowić
  sugarMaxLevel: 4,
  sugarSpread: 12, // kąt między pociskami w stopniach

  // Bugi: przerwa między kolejnymi maleje od Start do End przez spawnRampTime
  spawnIntervalStart: 1.5,
  spawnIntervalEnd: 0.3,
  spawnRampTime: 300,
  enemyHpEvery: 150, // co tyle sekund nowe bugi mają o 1 punkt życia więcej
  maxEnemies: 200,
  maxEnemyDeaths: 30, // animacje śmierci naraz
  enemyHitbox: 0.8, // jaka część grafiki buga liczy się przy trafieniach

  // Zdolność blink: co blinkEvery sekund bug znika prawie całkiem na blinkTime sekund
  blinkEvery: 4,
  blinkTime: 1,
  blinkAlpha: 0.15,
};
