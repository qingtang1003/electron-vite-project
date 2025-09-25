<template>
  <div class="side-bar">
    <div class="avatar">
      <img src="https://file.gubyte.cn/xiaoyanfei/blog/image/1729921244744WechatIMG269.jpeg" alt="">
    </div>
    <ul class="side-bar-tab">
        <li v-for="item of tabList" @click="selectTab(item)">
          <img :src="currentTab === item.name ? item.activeIcon : item.icon" alt="">
        </li>
    </ul>
    <div class="bottom-menu">
      <img src="@/assets/images/side/menu.svg" alt="">
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import {useRouter} from "vue-router";

// 定义标签项的类型
interface TabItem {
  path: string;
  name: string;
  icon: URL;
  activeIcon: URL;
}

const router = useRouter();

const tabList = ref<TabItem[]>([
  {
    path: 'chat',
    name: 'Chat',
    icon: new URL('@/assets/images/side/chat.svg', import.meta.url),
    activeIcon: new URL('@/assets/images/side/chat-active.svg', import.meta.url),
  },
  {
    path: 'contract',
    name: 'Contract',
    icon: new URL('@/assets/images/side/contract.svg', import.meta.url),
    activeIcon: new URL('@/assets/images/side/contract-active.svg', import.meta.url),
  },
  {
    path: 'group',
    name: 'Group',
    icon: new URL('@/assets/images/side/group.svg', import.meta.url),
    activeIcon: new URL('@/assets/images/side/group-active.svg', import.meta.url),
  },
  {
    path: 'collect',
    name: 'Collect',
    icon: new URL('@/assets/images/side/collect.svg', import.meta.url),
    activeIcon: new URL('@/assets/images/side/collect-active.svg', import.meta.url),
  }
]);

const currentTab = ref<string>('Chat');

const selectTab = (item: TabItem) => {
  currentTab.value = item.name;
  router.push(item.path);
};
</script>

<style scoped lang="scss">
.side-bar {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 40px;
  box-sizing: border-box;
  .avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    margin-bottom: 30px;
    flex-shrink: 0;
    cursor: pointer;
    -webkit-app-region: no-drag;
    img{
      width: 100%;
      height: 100%;
      border-radius: 50%;
    }
  }
  .side-bar-tab {
    flex: 1;
      li{
        width: 34px;
        height: 34px;
        list-style: none;
        margin-bottom: 30px;
        cursor: pointer;
        -webkit-app-region: no-drag;
        img{
          width: 100%;
          height: 100%;
        }
      }
  }
  .bottom-menu{
    cursor: pointer;
    -webkit-app-region: no-drag;
  }
}
</style>
