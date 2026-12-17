const on='Optimum Nutrition', mt='MuscleTech', mp='Myprotein',
  whey='Шар сүүний уураг',crea='Креатин',gain='Гейнер',iso='Изолят',cas='Казеин',
  cats=[whey,crea,gain,iso,cas],onURL='https://www.optimumnutrition.com/en-us/products/',
  notes={
   [whey]:'Сүүний шар сүүнээс гаргаж авсан нунтаг уураг.',
   [crea]:'Нунтаг хэлбэрийн креатин моногидрат.',
   [gain]:'Нүүрс ус, уураг агуулсан нунтаг холимог.',
   [iso]:'Шар сүүний уургийн изолят агуулсан нунтаг.',
   [cas]:'Сүүний казеины уураг агуулсан нунтаг.'
  }
const catalog=[
 ['gold',on,'Gold Standard 100% Whey',whey,399000,'2.56 кг','Extreme Milk Chocolate',80,24,onURL+'gold-standard-100-whey-protein-powder','Сүүн шоколадны амттай. Үйлдвэрлэгч нэг порцод 24 г уураг гэж заасан. 2.56 кг болон 80 порц нь BSS-ийн зарын мэдээлэл. Яг энэ савлагааг дэлгүүрээс нягтална уу.'],
 ['tech',mt,'100% Whey Protein',whey,199000,'2.4 кг','Triple Chocolate Supreme',null,24,'https://www.muscletech.com/collections/protein-peptides','Амт, жин, уургийн хэмжээг BSS-ийн зараас авсан. Яг энэ хувилбарыг үйлдвэрлэгчийн жагсаалтаас баталгаажуулаагүй.'],
 ['crea',on,'Micronized Creatine Powder',crea,119000,'300 г','Unflavored',60,null,onURL+'creatine-monohydrate-micronized-powder','Амт оруулаагүй. Үйлдвэрлэгчийн 60 порцтой хувилбарын нэг порцод 5 г креатин моногидрат агуулагдана.'],
 ['d4',on,'Serious Mass',gain,269000,'2.72 кг','Chocolate',8,50,'0748927022995'],
 ['d5',on,'Micronized Creatine Powder',crea,209000,'600 г','Unflavored',120,null,'0748927023855'],
 ['d6',on,'Gold Standard 100% Whey',whey,369000,'2.26 кг','Vanilla Ice Cream',73,24,'0748927028706'],
 ['d7',mp,'Impact Creatine',crea,89000,'250 г','Unflavoured',null,null,'5055534302002'],
 ['d8',mp,'Impact Whey Protein',whey,149000,'1 кг','Natural Chocolate',null,21,'5055534320259'],
 ['d9',mp,'Impact Whey Isolate',iso,189000,'1 кг','Natural Chocolate',null,24,'5055534325865'],
 ['d10',mt,'Nitro-Tech 100% Whey Gold',whey,329000,'2.27 кг','Double Rich Chocolate',67,24,'0631656710496'],
 ['d11','Dymatize','ISO100 Hydrolyzed',iso,169000,'725 г','Gourmet Vanilla',24,25,'0705016353057'],
 ['d12',on,'Gold Standard 100% Casein',cas,159000,'825 г','Vanilla',25,24,'0748927024197']
].map(([id,brand,name,category,price,weight,flavor,servings,protein,source,desc],i)=>({
 id,brand,name,category,price,weight,flavor,servings,protein,
 source:i<3?source:'https://world.openfoodfacts.org/product/'+source,
 desc:notes[category]+' '+(desc||'Савлагааны зургийг жишээ болгон харуулав. BSS-д худалдаалж байгаа эсэх нь тодорхойгүй.'),
 img:'assets/'+id+'.webp',alt:i>=3?'assets/'+id+'-full.webp':null,
 labelImage:[3,4,5,7,9,10,11].includes(i)?'assets/'+id+'-label.webp':null,demo:i>=3,featured:i<3,stock:null,status:'Тодруулах',extra:({crea:'Креатин моногидрат · 5 г',d5:'Креатин моногидрат · 5 г',d10:'34 г · 130 ккал · ойролцоогоор 67 порц',d11:'30 г · 110 ккал · ойролцоогоор 24 порц',d12:'33 г · 120 ккал'})[id]||null
}))
const defaultSettings={title:'BUILT FOR THE',line:'NEXT LEVEL.',subtitle:'Өөрийнхөө дараагийн түвшинд хүр.',promo:'BEST SELLING STORE',phone:'89998781',ig:'best_sellingstore_',bank:'ДЕМО БАНК',account:'XXXX XXXX XXXX',holder:'ДЕМО ХҮЛЭЭН АВАГЧ',instructions:'Гүйлгээний утгад захиалгын дугаарыг бичнэ.',fee:'',pickup:false,delivery:'Хүргэлтийн бүс, хугацаа, төлбөрийг дэлгүүрээс лавлана уу.',banner:''}
const stages=['Шинэ захиалга','Төлбөр хүлээгдэж буй','Төлбөр баталгаажсан','Бэлтгэж буй','Хүргэлтэд гарсан','Дууссан','Цуцлагдсан']
