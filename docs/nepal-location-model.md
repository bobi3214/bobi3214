# Nepal location model

Atithi defaults profiles to Nepal and `Asia/Kathmandu`. A profile stores province, district, municipality or rural municipality, city/town, ward number, general area, and optional private coordinates. The supported province names are Koshi, Madhesh, Bagmati, Gandaki, Lumbini, Karnali, and Sudurpashchim Province.

Public projections may expose only the visibility-approved city, district, province, and country. Ward, general area, private address, and coordinates are deliberately absent from the public projection and profile metadata. This remains true even when an owner selects broad profile visibility.

District and municipality values are normalized free text for now. This avoids baking changing local-government data into application enums. A future international location catalogue can replace these inputs without changing the public privacy boundary.
