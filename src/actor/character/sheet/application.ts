import { CharacterAFMBE, CreatureSheetAFMBE } from "actor";
import { DocumentSheetPartAFME } from "document-sheet";
import * as R from "remeda";
import {
    CharacterSheetConfiguration,
    CharacterSheetPart,
    CharacterSheetQuality,
    CharacterSheetRenderContext,
    CharacterSheetSkill,
} from ".";
import { QualityType } from "item";

abstract class CharacterSheetAFMBE<
    TParent extends CharacterAFMBE = CharacterAFMBE,
> extends CreatureSheetAFMBE<TParent> {
    static DEFAULT_OPTIONS: DeepPartial<CharacterSheetConfiguration> = {
        classes: ["character"],
        position: { height: 700 },
    };

    static PARTS: DocumentSheetPartAFME<CharacterSheetPart, CharacterSheetRenderContext> = {
        ...super.PARTS,
        qualities: {
            template: "systems/afmbe-idle/templates/actor/character/qualities.hbs",
            prepareContext: this.prepareQualitiesContext,
        },
        skills: {
            template: "systems/afmbe-idle/templates/actor/character/skills.hbs",
            prepareContext: this.prepareSkillsContext,
            scrollable: [".list"],
        },
    };

    static prepareQualitiesContext(this: CreatureSheetAFMBE, context: CharacterSheetRenderContext) {
        const [drawbacks, qualities] = R.pipe(
            this.actor.itemTypes.quality,
            R.map((item): CharacterSheetQuality & { type: QualityType } => {
                return { id: item.chainId, level: item.system.level, name: item.name, type: item.system.type };
            }),
            R.partition(({ type }) => type === "drawback"),
        );

        context.drawbacks = drawbacks;
        context.qualities = qualities;
    }

    static prepareSkillsContext(this: CharacterSheetAFMBE, context: CharacterSheetRenderContext) {
        context.skills = R.flatMap(this.actor.itemTypes.skill, (skill) =>
            R.map([skill, ...skill.system.deepSpecialties], (skill): CharacterSheetSkill => {
                return {
                    id: skill.chainId,
                    modifier: skill.system.modifier,
                    name: skill.name,
                    specialty: skill.system.isSpecialty,
                    uuid: skill.uuid,
                };
            }),
        );
    }
}

export { CharacterSheetAFMBE };
