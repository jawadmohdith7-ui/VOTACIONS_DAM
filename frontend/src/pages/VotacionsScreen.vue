<script setup>
import { ref } from 'vue'
import botoVotar from '@/components/botoVotar.vue'
import GraficVotacions from '@/components/GraficVotacions.vue'
import { onMounted , onUnmounted } from 'vue'

//PINIA
import { useAppStore } from '@/stores/app'
const store = useAppStore()

//WBSOCKETS
import WebSocketService from '@/services/WebSocketService';
let wsService;

const options = ref(['Opció 1', 'Opció 2', 'Opció 3', 'Opció 4']);

onMounted(() => {
      // Engengo el servei de websockets amb el port que tinc configurat al docker compose
      wsService = new WebSocketService('ws://localhost:3000');
      wsService.connect();
    })

onUnmounted(() => {
  if (wsService) {
    wsService.disconnect();
  }
});

function registrarVot(vot) {
  alert("Vot registrat");
  if (wsService) {
    wsService.sendVote(vot);
  }
}
</script>


<template>
  <div >
  
     <v-row>
      <v-col v-for="(actual, index) in options" :key="index" cols="12" sm="6" md="3">
        <botoVotar
          :voteCount="store.votos[index]"
          :idOption="index"
          @votar="registrarVot"
        >
        {{actual}}
        </botoVotar>
      </v-col>
    </v-row>
    <GraficVotacions />
    Votacions
  </div>
</template>

<style>

</style>
