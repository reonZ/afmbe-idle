import { DatabaseCreateCallbackOptions } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import { ActorAFMBE, CreatureAttributeField } from "actor";
import { TEST_DIFFICULTIES } from "application";
import { PhysicalItemAFMBE } from "item";
import { UserAFMBE } from "misc";
import * as R from "remeda";
import { ResolvedTaskRolls, TaskRoll } from "roll";
import { getDocumentFromUUIDSync, localize, render } from "utils";
import {
    TaskChatMessageAFMBE,
    TaskMessageContext,
    TaskMessageDataSchema,
    TaskMessageDataSource,
    TaskMessageSource,
} from ".";
import { ChatMessageDataModel } from "..";
import fields = foundry.data.fields;

class TaskMessageDataModel extends ChatMessageDataModel<TaskMessageDataSchema> {
    static defineSchema(): TaskMessageDataSchema {
        return {
            ...super.defineSchema(),
            attribute: new CreatureAttributeField({
                label: "afmbe.actor.creature.modifier.targets.attribute",
                nullable: true,
                required: false,
            }),
            category: new fields.StringField({
                required: false,
                nullable: true,
                blank: false,
                initial: undefined,
                choices: [...TEST_DIFFICULTIES, "task"],
            }),
            origin: new fields.DocumentUUIDField({
                embedded: true,
                type: "Item",
            }),
            modifiers: new fields.ArrayField(
                new fields.SchemaField({
                    label: new fields.StringField({
                        required: true,
                        nullable: false,
                        blank: false,
                        label: "afmbe.effect.label",
                    }),
                    origin: new fields.DocumentUUIDField({
                        embedded: true,
                        type: "Item",
                    }),
                    value: new fields.NumberField<number, number, true, false, true>({
                        required: true,
                        nullable: false,
                        integer: true,
                        initial: 1,
                        label: "EFFECT.FIELDS.changes.element.value.label",
                    }),
                }),
            ),
            traits: new fields.ArrayField(
                new fields.StringField({
                    required: true,
                    nullable: false,
                    blank: false,
                }),
            ),
        };
    }

    get classes(): string[] {
        return ["task"];
    }

    get isTask(): boolean {
        return this.category === "task";
    }

    get isTest(): boolean {
        return R.isIncludedIn(this.category, TEST_DIFFICULTIES);
    }

    get item(): PhysicalItemAFMBE<ActorAFMBE> | null {
        const item = getDocumentFromUUIDSync("Item", this.origin);
        return item?.isOfType("physical") ? (item as PhysicalItemAFMBE<ActorAFMBE>) : null;
    }

    prepareContext(): TaskMessageContext {
        const resolved = this.resolveRolls();
        const header = this.isTest
            ? localize("afmbe.message.task.header.test", this.category ?? "")
            : localize("afmbe.message.task.header", this.category ?? "default");

        return {
            dice: { ...resolved, rolls: this.parent.rolls },
            header,
            modifiers: this.modifiers,
            result: resolved.value + R.sumBy(this.modifiers, R.prop("value")),
        };
    }

    async getContent(): Promise<string> {
        const context = this.prepareContext();
        return render("systems/afmbe-idle/templates/message/task.hbs", context);
    }

    resolveRolls(): ResolvedTaskRolls {
        return TaskRoll.resolveRolls(this.parent.rolls);
    }

    async _preCreate(
        data: DeepPartial<TaskMessageSource>,
        _options: DatabaseCreateCallbackOptions,
        _user: UserAFMBE,
    ): Promise<boolean | void> {
        if (!data.rolls?.length) {
            const rolls = await TaskRoll.evaluate();
            this.parent.updateSource({ rolls });
        }
    }
}

interface TaskMessageDataModel extends TaskMessageDataSource {
    parent: TaskChatMessageAFMBE;
}

export { TaskMessageDataModel };
