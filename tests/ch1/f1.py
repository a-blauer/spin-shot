import json; from mk import *
side="CAM(1.35,900,230,250);"; q="CAM(0.55,1000,260,240);"
json.dump(film([('KingStrike',[0.3,0.68,0.84,0.92,0.99,1.2,1.35],side,1),('KingSwing',[0.4,0.62,0.74,0.92,1.15,1.29],q,1),('KingWhirl',[0.5,0.95,1.3,1.6],q,1)]),open('f1.json','w'))
json.dump(film([('KingGlide',[0.4,0.7,0.86,1.1],"CAM(1.35,1300,260,200);",0),('KingCrown',[0.34,0.6,0.8,1.0,1.4,2.0,2.5,2.8],q,1),('KingLights',[0.7,1.2,1.7],q,2),('KingDrop',[0.6,1.3,1.75,2.05],"CAM(0.4,1500,300,300);",2)]),open('f2.json','w'))
