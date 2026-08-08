<template>
  <Teleport to="body">
    <Transition name="ui-drawer">
      <div v-if="show" class="ui-drawer" :class="[`ui-drawer--${placement}`, rootClass]" :style="{ zIndex: layerZIndex }" @click.self="overlayClose">
        <aside ref="panel" :class="panelClass" role="dialog" aria-modal="true" :aria-labelledby="titleId" :aria-describedby="description ? descriptionId : undefined" tabindex="-1">
          <header :class="headerClass"><span v-if="$slots.header" :id="titleId" class="ui-drawer__sr-only">{{title}}</span><span v-if="$slots.header && description" :id="descriptionId" class="ui-drawer__sr-only">{{description}}</span><slot name="header"><div><h2 :id="titleId">{{title}}</h2><p v-if="description" :id="descriptionId">{{description}}</p></div></slot><button v-if="closable" type="button" aria-label="关闭" :disabled="loading" @click="requestClose('button')"><UiIcon><X/></UiIcon></button></header>
          <main :class="contentClass"><slot/></main><footer v-if="$slots.footer" :class="footerClass"><slot name="footer"/></footer>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>
<script setup>
import{ref}from'vue';import X from 'lucide-vue-next/dist/esm/icons/x.js'
import UiIcon from'./UiIcon.vue';import{useModalLayer}from'./useModalLayer';
const props=defineProps({show:Boolean,title:{type:String,required:true},description:String,placement:{type:String,default:'right',validator:value=>['left','right','bottom'].includes(value)},loading:Boolean,closable:{type:Boolean,default:true},closeOnOverlay:{type:Boolean,default:true},closeOnEsc:{type:Boolean,default:true},autoFocus:{type:Boolean,default:true},trapFocus:{type:Boolean,default:true},zIndex:{type:Number,default:10000},rootClass:{type:[String,Array,Object],default:''},panelClass:{type:[String,Array,Object],default:''},headerClass:{type:[String,Array,Object],default:''},contentClass:{type:[String,Array,Object],default:''},footerClass:{type:[String,Array,Object],default:''}});const emit=defineEmits(['update:show','close']);const panel=ref(null);const{titleId,descriptionId,layerZIndex,requestClose}=useModalLayer({props,emit,panel});function overlayClose(){if(props.closeOnOverlay)requestClose('overlay')}
</script>
<style scoped>
.ui-drawer{position:fixed;inset:0;display:flex;background:rgba(15,23,42,.42);backdrop-filter:blur(4px)}.ui-drawer--right{justify-content:flex-end}.ui-drawer--bottom{align-items:flex-end}:where(.ui-drawer)>:where(aside){display:flex;width:min(86vw,380px);height:100dvh;flex-direction:column;background:var(--ui-surface);box-shadow:var(--ui-shadow-panel);outline:0}:where(.ui-drawer--bottom)>:where(aside){width:100%;height:auto;max-height:min(78dvh,720px);border-radius:20px 20px 0 0}:where(.ui-drawer) :where(header){display:flex;align-items:flex-start;justify-content:space-between;gap:14px;padding:max(18px,env(safe-area-inset-top)) 18px 14px}:where(.ui-drawer--bottom) :where(header){padding-top:18px}:where(.ui-drawer) :where(h2){margin:0;font-size:18px}:where(.ui-drawer) :where(p){margin:4px 0 0;color:var(--ui-text-muted);font-size:11px}:where(.ui-drawer) :where(header button){display:grid;width:34px;height:34px;place-items:center;border:0;border-radius:50%;background:var(--ui-surface-muted);color:var(--ui-text-secondary);font-size:19px}:where(.ui-drawer) :where(main){min-height:0;flex:1;padding:14px;overflow:auto}:where(.ui-drawer) :where(footer){padding:12px 16px calc(12px + env(safe-area-inset-bottom))}.ui-drawer-enter-active,.ui-drawer-leave-active{transition:background .22s ease}.ui-drawer-enter-active aside,.ui-drawer-leave-active aside{transition:transform .25s cubic-bezier(.16,1,.3,1)}.ui-drawer-enter-from,.ui-drawer-leave-to{background:transparent}.ui-drawer--left.ui-drawer-enter-from aside,.ui-drawer--left.ui-drawer-leave-to aside{transform:translateX(-100%)}.ui-drawer--right.ui-drawer-enter-from aside,.ui-drawer--right.ui-drawer-leave-to aside{transform:translateX(100%)}.ui-drawer--bottom.ui-drawer-enter-from aside,.ui-drawer--bottom.ui-drawer-leave-to aside{transform:translateY(100%)}@media(prefers-reduced-motion:reduce){.ui-drawer,.ui-drawer aside{transition:none}}
.ui-drawer header button,.ui-drawer header button:not(:disabled):hover{background:transparent}
.ui-drawer__sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
</style>
