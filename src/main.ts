import { ActiveEffectAFMBE, EFFECT_CONFIG } from "active-effect";
import { ACTOR_CONFIG, ActorAFMBE } from "actor";
import { ChatMessageAFMBE, TaskMessageDataModel } from "chat-message";
import handlebarsHelpers from "handlebars-helpers";
import { ITEM_CONFIG, ItemAFMBE } from "item";
import * as R from "remeda";
import { TaskRoll } from "roll";
import { registerSettings } from "settings";
import systemConfig from "system-config";
import systemGame from "system-game";

Hooks.once("init", () => {
    CONFIG.AFMBE = systemConfig;

    CONFIG.ActiveEffect.documentClass = ActiveEffectAFMBE;
    for (const { data, type } of EFFECT_CONFIG) {
        CONFIG.ActiveEffect.dataModels[type] = data;
    }

    CONFIG.Actor.documentClass = ActorAFMBE;
    for (const { data, sheet, type } of ACTOR_CONFIG) {
        CONFIG.Actor.dataModels[type] = data;
        foundry.documents.collections.Actors.registerSheet("afmbe", sheet, {
            types: [type],
            makeDefault: true,
            label: `SHEETS.Actor.${type}`,
        });
    }

    CONFIG.Item.documentClass = ItemAFMBE;
    for (const { data, sheet, type } of ITEM_CONFIG) {
        CONFIG.Item.dataModels[type] = data;
        foundry.documents.collections.Items.registerSheet("afmbe", sheet, {
            types: [type],
            makeDefault: true,
            label: `SHEETS.Item.${type}`,
        });
    }

    CONFIG.ChatMessage.documentClass = ChatMessageAFMBE;
    CONFIG.ChatMessage.dataModels.task = TaskMessageDataModel;

    CONFIG.Dice.rolls.push(TaskRoll);

    game.afmbe = systemGame;
    Object.freeze(game.afmbe);

    Handlebars.registerHelper(handlebarsHelpers);
    registerSettings();
});

Hooks.on("dropCanvasData", (canvas, data, _event) => {
    if (data.type !== "Item") return;

    const rect = new PIXI.Rectangle(data.x, data.y);
    const target = R.pipe(
        [...canvas.tokens.quadtree.getObjects(rect)],
        R.filter((token) => token.visible),
        R.firstBy([(token) => token.document.elevation, "desc"], [(token) => token.document.sort, "desc"]),
    );

    const actor = target?.actor;
    if (!actor) return;

    const dataTransfer = new DataTransfer();
    dataTransfer.setData("text/plain", JSON.stringify(data));

    const dropEvent = new DragEvent("drop", { dataTransfer });
    actor.sheet["_onDrop"](dropEvent);

    return false;
});
