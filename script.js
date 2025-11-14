$(document).ready(function() {
    // Rend le menu initial persistant pour l'ajout dynamique
    let currentMenu = {
        Lundi: ["Salade César", "Soupe aux légumes", "Consommation : Thé"],
        Mardi: ["Steak frites", "Tarte aux pommes", "Jus de fruits"],
        Mercredi: ["Poisson grillé", "Riz pilaf", "Consommation : Café"],
        Jeudi: ["Pâtes carbonara", "Gâteau au chocolat"],
        Vendredi: ["Pizza Margherita", "Salade verte", "Consommation : Eau gazeuse"]
    };

    const newMenu = {
        Lundi: ["Poulet rôti", "Gratin dauphinois"],
        Mardi: ["Tacos Végétariens", "Crème glacée"],
        Mercredi: ["Ramen Tonkotsu", "Salade d'algues"],
        Jeudi: ["Burger Maison", "Frites de patate douce"],
        Vendredi: ["Moules frites", "Crêpe Suzette"]
    };

    const $menuContainer = $('#menuContainer');

    // --- Fonction de rendu unique et réutilisable ---
    function renderMenu(menuData) {
        $menuContainer.empty(); 

        if (Object.keys(menuData).length === 0) {
            $menuContainer.html('<p>Le menu est vide. Utilisez le bouton "Changer tout le Menu" pour le recharger.</p>');
            return;
        }

        for (const day in menuData) {
            // S'assurer que le jour a des plats avant de créer la div
            if (menuData[day] && menuData[day].length > 0) {
                const $dayDiv = $(`<div class="day-menu" data-day="${day}"><h3>${day}</h3></div>`);
                
                menuData[day].forEach(dish => {
                    const $dishItem = $(`
                        <div class="dish-item">
                            <span>${dish}</span>
                            <button class="delete-dish-btn">Supprimer ce plat</button>
                        </div>
                    `);
                    $dayDiv.append($dishItem);
                });

                $menuContainer.append($dayDiv);
            }
        }
    }

    // =======================================================
    // --- NOUVELLE LOGIQUE : AJOUTER UN PLAT ---
    // =======================================================
    $('#addDishBtn').on('click', function() {
        const selectedDay = $('#daySelect').val();
        const newDish = $('#dishInput').val().trim();

        if (selectedDay === "") {
            alert("Veuillez sélectionner un jour de la semaine.");
            return;
        }
        
        if (newDish === "") {
            alert("Veuillez entrer le nom du plat.");
            return;
        }

        // 1. Ajouter le plat au tableau de données persistant
        // S'assurer que le tableau pour ce jour existe
        if (!currentMenu[selectedDay]) {
             currentMenu[selectedDay] = [];
        }
        
        currentMenu[selectedDay].push(newDish);

        // 2. Vider les champs
        $('#dishInput').val('');
        $('#daySelect').val('');
        
        // 3. Re-rendre le menu complet pour mettre à jour l'affichage
        renderMenu(currentMenu);
        
        alert(`Le plat "${newDish}" a été ajouté au menu du ${selectedDay}.`);
    });


    // =======================================================
    // --- GESTION DES BOUTONS DE CONTRÔLE (Mis à jour pour utiliser currentMenu) ---
    // =======================================================

    // --- 1. Rendu initial ---
    renderMenu(currentMenu);
    
    // --- 2. Faire disparaître les menus "Consommation" ---
    $('#hideConsumptionBtn').on('click', function() {
        const $consumptionItems = $menuContainer.find('.dish-item:contains("Consommation")');

        if ($consumptionItems.length > 0) {
            $consumptionItems.fadeOut(500, function() {
                // Mettre à jour le modèle de données (currentMenu) pour qu'il soit persistant
                for (const day in currentMenu) {
                    currentMenu[day] = currentMenu[day].filter(dish => !dish.includes("Consommation"));
                }
                
                // Le re-rendu sera fait par l'action suivante ou un autre ajout.
                $(this).remove(); 
                alert(`Les menus 'Consommation' ont été masqués.`);
            });
        } else {
            alert("Aucun menu 'Consommation' trouvé ou ils sont déjà masqués.");
        }
    });

    // --- 3. Changer tout le menu ---
    $('#changeMenuBtn').on('click', function() {
        // Remplacer le menu actuel par le nouveau menu
        currentMenu = JSON.parse(JSON.stringify(newMenu)); // Copie profonde
        renderMenu(currentMenu);
        alert("Le menu a été entièrement changé !");
    });
    
    // --- 4. Supprimer tout le menu ---
    $('#resetMenuBtn').on('click', function() {
        if (confirm("Êtes-vous sûr de vouloir supprimer TOUT le menu ?")) {
            currentMenu = {}; // Vider le modèle de données
            $menuContainer.fadeOut(500, function() {
                renderMenu(currentMenu); // Rendre la liste vide
                $(this).fadeIn();
            });
        }
    });

    // --- 5. Supprimer un élément du menu au choix ---
    $menuContainer.on('click', '.delete-dish-btn', function() {
        const $dishItem = $(this).closest('.dish-item');
        const dishName = $dishItem.find('span:first').text().trim();
        const day = $dishItem.closest('.day-menu').data('day');
        
        if (confirm(`Voulez-vous vraiment supprimer "${dishName}" du ${day} ?`)) {
            
            // Mettre à jour le modèle de données (currentMenu)
            if (currentMenu[day]) {
                currentMenu[day] = currentMenu[day].filter(dish => dish !== dishName);
            }
            
            // Supprime l'élément du DOM avec une animation
            $dishItem.fadeOut(300, function() {
                $(this).remove();
                
                // Si le jour n'a plus de plats, enlever la section du jour
                if (currentMenu[day].length === 0) {
                     $menuContainer.find(`.day-menu[data-day="${day}"]`).remove();
                }
            });
        }
    });

});