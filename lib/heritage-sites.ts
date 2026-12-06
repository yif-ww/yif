/**
 * Sacred and historic Yoruba places shown in the homepage "Yoruba Heritage
 * Sites" band. Files live in /public/image/yoruba-places/<slug>/...
 */
export type HeritageSite = {
  src: string;
  name: string;
  location: string;
  alt: string;
};

export const HERITAGE_SITES: readonly HeritageSite[] = [
  {
    src: "/image/yoruba-places/osun-osogbo-sacred-grove/site_1118_0001-1000-740-20090922145846.jpg",
    name: "Osun-Osogbo Sacred Grove",
    location: "Osun State · UNESCO World Heritage",
    alt: "Osun-Osogbo Sacred Grove, UNESCO World Heritage Site, Osun State",
  },
  {
    src: "/image/yoruba-places/osun-osogbo-sacred-grove/site_1118_0005-1000-1118-20121213163409.jpg",
    name: "Osun-Osogbo Sacred Grove",
    location: "Osun State · Sculpture Walk",
    alt: "Sculptures along the Osun-Osogbo Sacred Grove",
  },
  {
    src: "/image/yoruba-places/osun-osogbo-sacred-grove/site_1118_0006-1000-1535-20121213163614.jpg",
    name: "Osun-Osogbo Sacred Grove",
    location: "Osun State · Riverside Shrine",
    alt: "Shrine within the Osun-Osogbo Sacred Grove",
  },
  {
    src: "/image/yoruba-places/idanre-hill/Idanre_Hills,_UNESCO_World_Heritage.jpg",
    name: "Idanre Hills",
    location: "Ondo State · UNESCO Tentative List",
    alt: "Idanre Hills, UNESCO World Heritage Site, Ondo State",
  },
  {
    src: "/image/yoruba-places/idanre-hill/Artistic_shot_of_the_hill.jpg",
    name: "Idanre Hills",
    location: "Ondo State",
    alt: "Artistic view of Idanre Hill, Ondo State",
  },
  {
    src: "/image/yoruba-places/olumo-rock/Entrance_to_Olumo_Rock.jpg",
    name: "Olumo Rock",
    location: "Abeokuta, Ogun State",
    alt: "Entrance to Olumo Rock, Abeokuta, Ogun State",
  },
  {
    src: "/image/yoruba-places/olumo-rock/Hide_out_cave_during_19th_century_Egba_war.jpg",
    name: "Olumo Rock",
    location: "Ogun State · 19th-century Egba refuge",
    alt: "Olumo Rock hide-out cave from the 19th-century Egba war",
  },
  {
    src: "/image/yoruba-places/ooni-palace/Ile_Oodua.jpg",
    name: "Ile Oodua",
    location: "Ile-Ife, Osun State · Ooni's Palace",
    alt: "Ile Oodua, the Ooni of Ife's royal palace, Ile-Ife",
  },
  {
    src: "/image/yoruba-places/ooni-palace/Palace_of_the_current_Ooni_of_Ife.jpg",
    name: "Palace of the Ooni of Ife",
    location: "Ile-Ife, Osun State",
    alt: "Palace of the current Ooni of Ife, Osun State",
  },
  {
    src: "/image/yoruba-places/erin-ijesha-waterfalls/Olumirin_falls.jpg",
    name: "Olumirin (Erin-Ijesha) Waterfalls",
    location: "Osun State",
    alt: "Olumirin (Erin-Ijesha) waterfalls, Osun State",
  },
  {
    src: "/image/yoruba-places/erin-ijesha-waterfalls/Erin-Ijesha_WaterFalls_StepsHikers.jpg",
    name: "Erin-Ijesha Waterfalls",
    location: "Osun State · Seven-tier ascent",
    alt: "Hikers ascending Erin-Ijesha waterfalls",
  },
  {
    src: "/image/yoruba-places/ikogosi-warm-springs/Ikogosi_Warm_Spring,_Ekiti_State,_Nigeria_-_1.jpg",
    name: "Ikogosi Warm Springs",
    location: "Ekiti State",
    alt: "Ikogosi Warm Springs, Ekiti State",
  },
  {
    src: "/image/yoruba-places/ikogosi-warm-springs/Ikogosi_Cold_and_Warm_Spring_Waterpath.jpg",
    name: "Ikogosi Warm & Cold Springs",
    location: "Ekiti State · Confluence point",
    alt: "Confluence of cold and warm springs at Ikogosi, Ekiti State",
  },
];
