/** The songs of the music bar. All of them may be used on a website as long as the musician is named next to the controls. Only made evenly loud. */
export type Song = { wall: string; title: string; artist: string; length: number; file: string; cover: string; href: string; licence: string; lyrics?: [from: number, to: number, line: string][] };
export const SONGS: Song[] = [
  { wall: "columbina", title: "She Dreams in Blue", artist: "Josh Woodward", length: 317.3, file: "/music/she-dreams-in-blue.m4a", cover: "/walls/columbina-cover.webp", href: "https://www.joshwoodward.com/song/SheDreamsinBlue", licence: "CC BY 4.0", lyrics: [
    [20.6, 23.7, "The tiptoes on the bedroom floor"],
    [24.0, 27.5, "These quiet eyes are spinning in the dark"],
    [31.1, 34.3, "The secret wish that none will know"],
    [34.3, 38, "She keeps it locked up in her pale heart"],
    [43, 48.7, "Wait for it, it's tired and it's true"],
    [52.7, 59.8, "Wait for it, it's all she ever knew"],
    [64.7, 71, "She dreams in blue"],
    [76.2, 81.6, "She dreams in blue"],
    [81.9, 88.4, "Wait for it, it's all she ever knew"],
    [108.4, 111.6, "The background hum of city streets"],
    [111.7, 114.9, "And whispers from the neighbors intertwine"],
    [119.1, 122.4, "The distant glow of beacon lights are"],
    [122.6, 126.3, "Breaking through the cracks between the blinds"],
    [130.1, 136, "Wait for it, it's hiding out of view"],
    [142, 149.6, "Wait for it, it's all she ever knew"],
    [153.6, 158.4, "She dreams in blue"],
    [163.6, 169.8, "She dreams in blue"],
    [169.9, 176.2, "Wait for it, it's all she ever knew"],
    [215.2, 218.5, "She opens up her weary eyes"],
    [218.7, 222.3, "The foggy cloud of vision fills the air"],
    [225.7, 228.9, "She strains to make some sense of all the"],
    [229.1, 232.9, "Abstract shapes and colors everywhere"],
    [236.8, 242.2, "But all the blue just fades away dissolving in a haze of grey"],
    [242.7, 247.4, "And lost inside her empty mind is everything she tried to find"],
    [247.8, 255, "And all the blue just fades away, she lost it in a haze of grey"],
    [260.1, 265, "She dreams in blue"],
    [270.9, 276.4, "She dreams in blue"],
    [276.6, 286.1, "Wait for it, it's all she ever knew"],
  ] },
  { wall: "fuji", title: "Night Owl", artist: "Broke For Free", length: 194.1, file: "/music/night-owl.m4a", cover: "/walls/fuji-small.webp", href: "https://freemusicarchive.org/music/Broke_For_Free/Directionless_EP/", licence: "CC BY 3.0" },
  { wall: "wheat", title: "Day Bird", artist: "Broke For Free", length: 223.3, file: "/music/day-bird.m4a", cover: "/walls/wheat-small.webp", href: "https://freemusicarchive.org/music/Broke_For_Free/Directionless_EP/", licence: "CC BY 3.0" },
  { wall: "wave", title: "Something Elated", artist: "Broke For Free", length: 234.5, file: "/music/something-elated.m4a", cover: "/walls/wave-small.webp", href: "https://freemusicarchive.org/music/Broke_For_Free/Something_EP/", licence: "CC BY 3.0" },
];

/** Three wallpapers for wallsong, all in the public domain, and the colours Ashura takes from each one. */
export const WALLS = [
  { id: "fuji", name: "Red Fuji", by: "Hokusai", at: "50% 30%", palette: {"background": "#1c110e", "on_background": "#f5ddd9", "surface_container_low": "#251916", "surface_container": "#291d1a", "on_surface": "#f5ddd9", "on_surface_variant": "#dfbfb9", "outline": "#a78a85", "outline_variant": "#58413d", "primary": "#ffb4a5", "on_primary": "#650900", "primary_container": "#a83622", "secondary": "#ffb4a5", "secondary_container": "#71392e", "on_secondary_container": "#ffdcd6"} },
  { id: "wheat", name: "Wheat Field", by: "Van Gogh", at: "50% 62%", palette: {"background": "#14130e", "on_background": "#e6e2d9", "surface_container_low": "#1d1c16", "surface_container": "#21201a", "on_surface": "#e6e2d9", "on_surface_variant": "#cbc7b5", "outline": "#949181", "outline_variant": "#49473a", "primary": "#d0c97e", "on_primary": "#353100", "primary_container": "#696424", "secondary": "#cdc8a4", "secondary_container": "#4a482c", "on_secondary_container": "#e7e1bc"} },
  { id: "wave", name: "The Great Wave", by: "Hokusai", at: "50% 40%", palette: {"background": "#111416", "on_background": "#e2e2e5", "surface_container_low": "#191c1e", "surface_container": "#1d2022", "on_surface": "#e2e2e5", "on_surface_variant": "#c1c7ce", "outline": "#8b9198", "outline_variant": "#41484d", "primary": "#9bcdef", "on_primary": "#00344b", "primary_container": "#4a7c9b", "secondary": "#b6c9d8", "secondary_container": "#374955", "on_secondary_container": "#d0e3f2"} },
];
