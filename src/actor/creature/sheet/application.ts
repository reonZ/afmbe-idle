import { ActorSheetAFMBE } from "actor";
import { DocumentSheetPartAFME } from "document-sheet";
import * as R from "remeda";
import { splitString } from "utils";
import { CreatureSheetConfiguration, CreatureSheetPart, CreatureSheetRenderContext, RollTaskTargetData } from ".";
import { CREATURE_ATTRIBUTES, CREATURE_SECONDARIES, CreatureAFMBE, CreatureAttributes } from "..";

abstract class CreatureSheetAFMBE<TParent extends CreatureAFMBE = CreatureAFMBE> extends ActorSheetAFMBE<TParent> {
    static DEFAULT_OPTIONS: DeepPartial<CreatureSheetConfiguration> = {
        classes: ["creature"],
        actions: {
            "roll-task": this.#rollTask,
        },
    };

    static PARTS: DocumentSheetPartAFME<CreatureSheetPart, CreatureSheetRenderContext> = {
        header: {
            template: "systems/afmbe-idle/templates/actor/creature/sheet-header.hbs",
        },
        attributes: {
            template: "systems/afmbe-idle/templates/actor/creature/attributes.hbs",
            prepareContext: this.prepareAttributesContext,
        },
    };

    static prepareAttributesContext(this: CreatureSheetAFMBE, context: CreatureSheetRenderContext) {
        context.img = this.actor.img;

        context.primary = R.map(CREATURE_ATTRIBUTES, (key) => {
            const label = CreatureAttributes.getLabel(key);
            const value = this.actor.system.attributes[key];
            return { key, label, value };
        });

        context.secondary = R.map(CREATURE_SECONDARIES, (key) => {
            const { value, label, max } = this.actor.system[key];
            return { key, label, max: max === Infinity ? null : max, value };
        });

        context.speed = this.actor.system.speed;
    }

    static #rollTask(this: CreatureSheetAFMBE, event: PointerEvent, target: HTMLElement) {
        const data = target.dataset as RollTaskTargetData;

        this.actor.system.rollTask({
            disable: splitString(data.disable ?? ""),
            mode: event.ctrlKey ? "private" : "public",
            origin: data.origin,
            select: R.pick(data, ["attribute", "difficulty", "skill"]),
        });
    }
}

export { CreatureSheetAFMBE };
