<template>
  <div class="page-container main-page">
    <side-bar></side-bar>
    <div class="main-panel">
      <router-view></router-view>
    </div>
  </div>
</template>

<script setup lang="ts">
import sideBar from '@/components/side-bar/index.vue'
import {useRouter} from "vue-router";

const router = useRouter();

const close = () => {
  // window.ipcRenderer.send('request-close-window');
  window.ipcRenderer.send('window-control', 'maximize');

}

</script>

<style lang="scss" scoped>
.main-page {
  width: 100%;
  height: 100%;
  background: #F7F7F8;
  -webkit-app-region: drag;
  display: flex;
  .side-bar{
    width: 60px;
    height: 100%;
    flex-shrink: 0;
    background: #EEEFF0;
  }
  .main-panel{
    flex: 1;
    padding: 32px 5px 5px 5px;
    height: 100%;
    box-sizing: border-box;
  }
}

</style>
