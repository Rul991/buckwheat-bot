import Recipe from "../../utils/recipes/Recipe"
import { boltItem, craftWorkUpItem, damItem, fireGunFuelItem, fireGunItem, fuelOreItem, glassItem, lootboxItem, lootboxMaterialItem, metalItem, orbitalGunItem, pistolAmmoItem, stringsItem, valGiftItem, valLeafItem, woodItem, woodSwordItem } from "../items/inventory"

export const craftWorkUpRecipe = new Recipe({
    id: 0,
    level: 10,
    experience: 25,
    materials: [
        {
            item: glassItem,
            count: 1
        },
        {
            item: metalItem,
            count: 2
        },
        {
            item: woodItem,
            count: 3
        }
    ],
    result: {
        item: craftWorkUpItem,
        count: 1
    }
})

export const pistolAmmoRecipe = new Recipe({
    id: 1,
    level: 5,
    experience: 1,
    materials: [
        {
            item: metalItem,
            count: 2
        }
    ],
    result: {
        item: pistolAmmoItem,
        count: 10
    }
})

export const valGiftRecipe = new Recipe({
    id: 2,
    level: 1,
    experience: 100,
    materials: [
        {
            item: stringsItem,
            count: 5
        },
        {
            item: valLeafItem,
            count: 1
        },
        {
            item: woodItem,
            count: 3
        }
    ],
    result: {
        item: valGiftItem,
        count: 1
    }
})

export const woodSwordRecipe = new Recipe({
    id: 3,
    level: 1,
    experience: 7,
    materials: [
        {
            item: woodItem,
            count: 7
        }
    ],
    result: {
        item: woodSwordItem,
        count: 1
    }
})

export const lootboxRecipe = new Recipe({
    id: 4,
    level: 7,
    experience: 500,
    materials: [
        {
            item: lootboxMaterialItem,
            count: 36
        }
    ],
    result: {
        item: lootboxItem,
        count: 1
    }
})

export const orbitalGunRecipe = new Recipe({
    id: 5,
    level: 99,
    experience: 1_000_000,
    materials: [
        {
            item: metalItem,
            count: 10_000
        },
        {
            item: fuelOreItem,
            count: 2_000
        }
    ],
    result: {
        item: orbitalGunItem,
        count: 1
    }
})

export const woodFromDamRecipe = new Recipe({
    id: 6,
    level: 35,
    experience: 50,
    materials: [
        {
            item: damItem,
            count: 1
        }
    ],
    result: {
        item: woodItem,
        count: 110
    }
})

export const boltRecipe = new Recipe({
    id: 7,
    level: 1,
    experience: 3,
    materials: [
        {
            item: metalItem,
            count: 3
        }
    ],
    result: {
        item: boltItem,
        count: 1
    }
})

export const fireGunFuelRecipe = new Recipe({
    id: 8,
    level: 17,
    experience: 17,
    materials: [
        {
            item: metalItem,
            count: 2
        },
        {
            item: fuelOreItem,
            count: 1
        }
    ],
    result: {
        item: fireGunFuelItem,
        count: 1
    }
})

export const fireGunRecipe = new Recipe({
    id: 9,
    level: 17,
    experience: 170,
    materials: [
        {
            item: metalItem,
            count: 5
        },
        {
            item: boltItem,
            count: 3
        },
        {
            item: fireGunFuelItem,
            count: 1
        }
    ],
    result: {
        item: fireGunItem,
        count: 1
    }
})

export const recipes: Recipe[] = [
    craftWorkUpRecipe,
    pistolAmmoRecipe,
    valGiftRecipe,
    woodSwordRecipe,
    lootboxRecipe,
    orbitalGunRecipe,
    woodFromDamRecipe,
    boltRecipe,
    fireGunFuelRecipe,
    fireGunRecipe
]