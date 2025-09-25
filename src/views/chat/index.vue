<template>
  <div class="chat-page">
    <div class="side-contract"></div>
    <div class="content-container"></div>
  </div>
</template>

<style scoped lang="scss">
.chat-page {
  width: 100%;
  height: 100%;
  display: flex;

  .side-contract {
    width: 300px;
    height: 100%;
    flex-shrink: 0;
    background: #fff;
  }

  .content-container {
    flex: 1;
    height: 100%;
    margin-left: 5px;
    background: #fff;
  }
}

</style>
