import type { Characteristics } from "../../../types/duels"
import type { StartUp } from "../../../types/types"
import CharacteristicsUtils from "../chars/CharacteristicsUtils"
import type Skill from "../skill/Skill"

export default class Character {
    private _totalSkills: Skill[]
    skills: {
        showable: Skill[]
        main: Skill
    }

    hp: StartUp<number>
    mana: StartUp<number>

    constructor({
        hp,
        mana,
        skills
    }: Pick<Character, 'hp' | 'mana' | 'skills'>) {
        this.hp = hp
        this.mana = mana

        this.skills = skills
        this._totalSkills = [
            this.skills.main,
            ...this.skills.showable.sort((a, b) => a.level - b.level),
        ]
    }

    private _calcStartUp(level: number, startup: StartUp<number>): number {
        return CharacteristicsUtils.calcStartUp(level, startup)
    }

    getMana(level: number): number {
        return this._calcStartUp(
            level,
            this.mana
        )
    }

    getHealth(level: number): number {
        return this._calcStartUp(
            level,
            this.hp
        )
    }

    getMaxCharacteristics(level: number): Characteristics {
        return {
            hp: this.getHealth(level),
            mana: this.getMana(level),
        }
    }

    canUse(skill: Skill, level: number): boolean | undefined {
        if(skill == this.skills.main) return undefined
        return this._totalSkills.some(v => v.id == skill.id && v.level <= level)
    }

    getSkills(): Skill[] {
        return this._totalSkills
    }
}