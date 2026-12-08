import {
    ApplicationClosingOptions,
    ApplicationRenderOptions,
} from "@7h3laughingman/foundry-types/client/applications/_types.mjs";
import { ItemUUID } from "@7h3laughingman/foundry-types/common/documents/_module.mjs";
import { CREATURE_ATTRIBUTES, CreatureAFMBE, CreatureAttributes, CreatureModifier } from "actor";
import { PreCreateTaskMessageSource, TaskMessageModifier } from "chat-message";
import * as R from "remeda";
import { TaskRollType, TaskTarget } from "roll";
import { localize, signedNumber } from "utils";
import {
    BaseTaskApplicationAttributesSelect,
    BaseTaskApplicationDifficultySelect,
    BaseTaskApplicationSkillSelect,
    TaskApplicationConfiguration,
    TaskApplicationData,
    TaskApplicationRenderContext,
    TaskApplicationSelected,
    TaskApplicationSelectKey,
    TaskApplicationSelects,
    TEST_DIFFICULTIES,
    TestDifficulty,
    UNTRAINED_RANGE,
} from ".";
import { ApplicationAFMBE, ApplicationConfigurationAFMBE } from "..";

class TaskApplicationAFMBE extends ApplicationAFMBE<TaskApplicationConfiguration> {
    #actor: CreatureAFMBE;
    #disable: TaskApplicationSelectKey[];
    #modifiers: CreatureModifier[];
    #origin: ItemUUID | undefined;
    #private: boolean;
    #selected: TaskApplicationSelected;
    #target: Partial<TaskTarget> | undefined;
    #untrained: number = -2;

    static DEFAULT_OPTIONS: DeepPartial<TaskApplicationConfiguration> = {
        classes: ["task"],
        position: { height: 450, width: 600 },
        actions: {
            "add-modifier": this.#addModifier,
            "cancel-roll": this.#cancelRoll,
            "roll-task": this.#rollTask,
            "toggle-modifier": this.#toggleModifier,
        },
        scrollable: [".panel.right"],
    };

    constructor(
        options: DeepPartial<ApplicationConfigurationAFMBE> &
            Omit<TaskApplicationConfiguration, keyof ApplicationConfigurationAFMBE>,
    ) {
        const actor = options.actor;
        const { disable, mode, origin, select = {}, target } = options.data;

        super(options);

        this.#actor = actor;
        this.#disable = R.isArray(disable) ? disable.slice() : [];
        this.#modifiers = R.map(actor.system.modifiers, (modifier) => modifier.clone());
        this.#origin = origin;
        this.#private = mode === "private";
        this.#selected = foundry.utils.mergeObject(
            { attribute: CREATURE_ATTRIBUTES[0], difficulty: TEST_DIFFICULTIES[0], skill: "" } as const,
            R.isObjectType(select) ? foundry.utils.deepClone(select) : {},
        );
        this.#target = target;
    }

    static #addModifier(this: TaskApplicationAFMBE, _event: PointerEvent, target: HTMLElement) {
        const value = target.previousElementSibling as HTMLInputElement;
        const label = value.previousElementSibling as HTMLInputElement;

        const modifier = new CreatureModifier(
            {
                active: true,
                label: label.value.trim(),
                value: value.valueAsNumber || 1,
            },
            { parent: this.actor },
        );

        this.#modifiers.push(modifier);

        this.render();
    }

    static #cancelRoll(this: TaskApplicationAFMBE) {
        this.close();
    }

    static create(actor: CreatureAFMBE, data: TaskApplicationData = {}): TaskApplicationAFMBE {
        const app = new this({ actor, data });
        app.render(true);
        return app;
    }

    static async #rollTask(this: TaskApplicationAFMBE) {
        const modifiers = R.map(this.modifierInstances, (modifier): TaskMessageModifier => {
            return {
                label: modifier.label,
                origin: modifier.origin?.uuid ?? null,
                value: modifier.resolvedValue,
            };
        });

        const data: PreCreateTaskMessageSource = {
            speaker: ChatMessage.implementation.getSpeaker({ actor: this.actor }),
            system: {
                attribute: this.#selected.attribute,
                category: this.rollType === "task" ? "task" : (this.#selected.difficulty as TestDifficulty),
                modifiers,
                origin: this.#origin,
                traits: this.#target?.traits,
            },
            type: "task",
        };

        ChatMessage.implementation.create(data, { messageMode: this.#private ? "blind" : "public" });
        this.close();
    }

    static #toggleModifier(this: TaskApplicationAFMBE, _event: PointerEvent, target: HTMLElement) {
        const index = Number(target.dataset.index);
        if (isNaN(index)) return;

        const modifier = this.#modifiers[index];

        if (modifier) {
            modifier.active = !modifier.active;
            this.render();
        }
    }

    get actor(): CreatureAFMBE {
        return this.#actor;
    }

    get isTask(): boolean {
        return this.rollType === "task";
    }

    get isTest(): boolean {
        return this.rollType === "test";
    }

    get isSimpleTest(): boolean {
        return this.isTest && this.#selected.difficulty === "simple";
    }

    get isUntrained(): boolean {
        return this.#selected.skill === "untrained";
    }

    get rollType(): TaskRollType {
        return this.#selected.skill === "" ? "test" : "task";
    }

    get template(): string {
        return "systems/afmbe-idle/templates/application/task.hbs";
    }

    _initializeApplicationOptions(options: TaskApplicationConfiguration): TaskApplicationConfiguration {
        const { actor } = options;
        options = super._initializeApplicationOptions(options) as TaskApplicationConfiguration;
        options.id = "{id}";
        options.uniqueId = `RollTask-${actor.uuid.replaceAll(".", "-")}`;
        options.window.title = `${localize("afmbe.actor.creature.task.title")} - ${actor.name}`;
        return options;
    }

    get attributeSelect(): BaseTaskApplicationAttributesSelect {
        return {
            key: "attribute",
            label: localize("afmbe.actor.creature.task.attribute"),
            options: R.map(CREATURE_ATTRIBUTES, (value) => {
                const label = CreatureAttributes.getLabel(value);
                const modifier = signedNumber(this.actor.system.attributes[value]);
                return { value, label: `${label} (${modifier})` };
            }),
        };
    }

    get difficultySelect(): BaseTaskApplicationDifficultySelect {
        return {
            key: "difficulty",
            label: localize("afmbe.actor.creature.task.difficulty.title"),
            options: R.map(this.isTest ? TEST_DIFFICULTIES : (["standard"] as const), (value) => {
                const label = localize("afmbe.actor.creature.task.difficulty", value);
                return { value, label };
            }),
        };
    }

    get skillSelect(): BaseTaskApplicationSkillSelect {
        const options: BaseTaskApplicationSkillSelect["options"] = R.pipe(
            this.actor.itemTypes.skill,
            R.filter((skill) => !skill.system.isSpecialty),
            R.flatMap((skill) => {
                const specialties = skill.system.deepSpecialties;
                const group = specialties.length ? skill.name : undefined;

                return R.map([skill, ...specialties], ({ chainId, name, system }) => {
                    return { group, label: `${name} (${system.modifier})`, value: chainId };
                });
            }),
        );

        options.unshift(
            { value: "", label: "" },
            { value: "untrained", label: localize("afmbe.item.skill.untrained.label") },
        );

        return {
            key: "skill",
            label: localize("TYPES.Item.skill"),
            options,
        };
    }

    get modifierInstances(): CreatureModifier[] {
        const { attribute, skill } = this.#selected;
        const modifiers: CreatureModifier[] = [
            new CreatureModifier(
                {
                    active: true,
                    label: CreatureAttributes.getLabel(attribute),
                    value: this.actor.system.attributes[attribute] * (this.isSimpleTest ? 2 : 1),
                },
                { parent: this.actor },
            ),
        ];

        if (skill === "untrained") {
            modifiers.push(
                new CreatureModifier(
                    {
                        active: true,
                        label: localize("afmbe.item.skill.untrained.label"),
                        affects: "task",
                        value: this.#untrained,
                    },
                    { parent: this.actor },
                ),
            );
        } else if (skill !== "") {
            const actorSkill = this.actor.items.get(skill);

            if (actorSkill?.isOfType("skill")) {
                const modifier = new CreatureModifier(
                    {
                        active: true,
                        affects: "task",
                        label: actorSkill.system.label,
                        value: actorSkill.system.bonus,
                    },
                    { origin: actorSkill, parent: this.actor },
                );

                modifiers.push(modifier);
            }
        }

        modifiers.push(...R.filter(this.validModifiers, R.prop("active")));

        return modifiers;
    }

    get validModifiers(): CreatureModifier[] {
        const rollType = this.rollType;
        const traits = this.#target?.traits ?? [];

        return this.#modifiers.filter((modifier) => {
            const targets = modifier.targets;
            if (modifier.invalid) return false;
            if (modifier.affects !== "all" && modifier.affects !== rollType) return false;
            if (targets.attribute && targets.attribute !== this.#selected.attribute) return false;
            if (!traits.length || !targets.traits?.length) return true;
            return targets.traits.some((trait) => R.isIncludedIn(trait, traits));
        });
    }

    async _prepareContext(): Promise<TaskApplicationRenderContext> {
        const selects = R.map(
            [this.attributeSelect, this.difficultySelect, this.skillSelect] as const,
            ({ key, label, options }) => {
                return {
                    disable: options.length <= 1 || this.#disable.includes(key),
                    key,
                    label,
                    options,
                    selected: this.#selected[key],
                };
            },
        ) as TaskApplicationSelects;

        return {
            modifiers: this.validModifiers,
            selects,
            private: this.#private,
            rollType: this.rollType,
            total: signedNumber(R.sumBy(this.modifierInstances, R.prop("resolvedValue"))),
            untrained: this.isUntrained ? { ...UNTRAINED_RANGE, value: this.#untrained } : null,
        };
    }

    async _onFirstRender(context: object, options: ApplicationRenderOptions): Promise<void> {
        await super._onFirstRender(context, options);
        this.actor.apps[this.id] = this;
    }

    _onClose(options: ApplicationClosingOptions): void {
        super._onClose(options);
        delete this.actor.apps[this.id];
    }

    _activateListeners(html: HTMLElement) {
        for (const el of html.querySelectorAll<HTMLSelectElement>("select")) {
            el.addEventListener("change", () => {
                const category = el.name as TaskApplicationSelectKey;
                this.#selected[category] = el.value as never;
                this.render();
            });
        }

        const privateEl = html.querySelector<HTMLInputElement>(`[name="private"]`);
        if (privateEl) {
            privateEl.addEventListener("change", () => {
                this.#private = privateEl.checked;
            });
        }

        const untrainedEl = html.querySelector<HTMLInputElement>(`[name="untrained"]`);
        if (untrainedEl) {
            untrainedEl.addEventListener("change", () => {
                const { max, min } = UNTRAINED_RANGE;
                this.#untrained = Math.clamp(untrainedEl.valueAsNumber, min, max);
                this.render();
            });
        }
    }
}

export { TaskApplicationAFMBE };
