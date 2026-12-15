/* ==========================================================================
   المود 10: مُنظم الخزائن الآلي (Auto Chest Sorter)
   معيار MECANE: الرسائل بالإنجليزية، التعليقات بالعربية، بدون إيموجيات
   ========================================================================== */

ModPE.setItem(516, "stick", 0, "Chest Sorter", 1);

function useItem(x, y, z, itemId, blockId, side, itemData, blockData) {
    if (itemId == 516 && blockId == 54) {
        var items = [];
        for (var slot = 0; slot < 27; slot++) {
            var id = Level.getChestSlot(x, y, z, slot);
            var count = Level.getChestSlotCount(x, y, z, slot);
            var data = Level.getChestSlotData(x, y, z, slot);
            if (id > 0 && count > 0) {
                items.push({ id: id, count: count, data: data });
            }
            Level.setChestSlot(x, y, z, slot, 0, 0, 0);
        }

        items.sort(function(a, b) { return a.id - b.id; });

        for (var i = 0; i < items.length; i++) {
            Level.setChestSlot(x, y, z, i, items[i].id, items[i].data, items[i].count);
        }

        clientMessage("[Sorter] Chest contents organized successfully!");
    }
}
