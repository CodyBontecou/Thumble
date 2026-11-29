import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AppState, Linking, Text, TextInput, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useFocusEffect, useRouter, useLocalSearchParams } from 'expo-router';
import { onboarding } from '../onboarding';
import { connection } from '../connection';
import { followPairingLink } from '../pairing-link';
import { Actions, Button, Columns, Eyebrow, Page, colors, ui } from '../ui/design';

export default function PairScreen() {
  const router = useRouter();
  const [permission, requestPermission, getPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [link, setLink] = useState('');
  const [error, setError] = useState('');
  // Camera problems are not pairing failures: keep them out of the pairing status.
  const [cameraError, setCameraError] = useState('');
  const state = useSyncExternalStore(connection.subscribe, connection.snapshot);
  const params = useLocalSearchParams();
  const barcodeClaimed = useRef(false);
  const autoScanHandled = useRef(false);
  async function connect(value) {
    setScanning(false); setError('');
    try { await connection.connect(value); } catch (failure) { setError(failure.message); }
  }
  const scan = useCallback(async () => {
    setError(''); setCameraError('');
    const result = permission?.granted ? permission : await requestPermission();
    if (result.granted) { barcodeClaimed.current = false; setScanning(true); }
    else setCameraError(result.canAskAgain ? 'Scanning needs the camera. Tap Scan to allow it, or paste the pairing link from your computer.' : 'Thumble can’t use the camera. Turn on Camera in Settings, or paste the pairing link from your computer.');
  }, [permission, requestPermission]);
  // Returning from Settings: pick up a newly granted camera without a restart.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', phase => {
      if (phase === 'active') void getPermission().then(result => { if (result.granted) setCameraError(''); }).catch(() => {});
    });
    return () => subscription.remove();
  }, [getPermission]);
  const cameraBlocked = !!permission && !permission.granted && !permission.canAskAgain;
  useEffect(() => {
    if (params.scan !== '1' || params.data || !permission || autoScanHandled.current || state.phase !== 'offline') return;
    autoScanHandled.current = true;
    void scan().catch(failure => setError(failure.message));
  }, [params.scan, params.data, permission, scan, state.phase]);
  useFocusEffect(useCallback(() => {
    if (typeof params.data !== 'string') return;
    setError('');
    return followPairingLink(connection, AppState, `thumble://pair?data=${params.data}`, failure => setError(failure.message));
  }, [params.data]));
  useEffect(() => {
    if (state.phase === 'connected') void onboarding.update({ paired: true }).then(() => router.dismissTo(params.returnTo === 'connect' ? '/connect' : params.returnTo === 'wow' ? '/wow-setup' : params.returnTo === 'journey' ? '/journey' : params.setup === '1' ? '/onboarding' : '/')).catch(failure => setError(failure.message));
  }, [state.phase, router, params.setup, params.returnTo]);
  // Setup already introduced pairing; don't repeat its heading and install steps.
  const fromSetup = params.returnTo === 'connect';
  const failure = error || (state.phase === 'offline' && !state.detail.startsWith('Practice') ? state.detail : '');
  return <Page style={{ paddingTop: 16 }} footer={<Actions status={state.phase === 'connecting' ? state.detail : failure ? 'Could not pair. Scan the current code on your computer.' : 'Same Wi-Fi · encrypted connection'}>
    <View style={{ flex: 1 }}>{cameraBlocked ? <Button onPress={() => { void Linking.openSettings(); }} testID="pair-open-settings">Open Settings</Button> : <Button disabled={state.phase === 'connecting' || (scanning && !!permission?.granted)} onPress={scan} testID="pair-scan">{scanning && permission?.granted ? 'Scanning…' : 'Scan computer QR code'}</Button>}</View>
    {typeof params.data === 'string' && <View style={{ flex: 1 }}><Button secondary disabled={state.phase === 'connecting'} onPress={() => connect(`thumble://pair?data=${params.data}`)}>Try pairing again</Button></View>}
  </Actions>}>
    <Columns><View style={[ui.column, { gap: 16 }]}>{fromSetup
      ? <><Eyebrow>Setup · step 1 of 3</Eyebrow><Text accessibilityRole="header" style={ui.heading}>Scan the QR code in Thumble Receiver’s Pair phone window.</Text></>
      : <><Eyebrow>Connect your computer</Eyebrow><Text accessibilityRole="header" style={ui.title}>{'Connect your phone.\nPlay on your computer.'}</Text><Text style={ui.body}>Install Thumble Receiver for your computer and open it. Open its pairing window, then scan the QR code here. Keep both devices on the same Wi-Fi.</Text></>}
      <Text style={ui.small}>{state.phase === 'connecting' ? state.detail : 'Pairing codes expire after two minutes. Your connection is encrypted.'}</Text>
    </View><View style={[ui.column, { gap: 16 }]}>{!!(failure || cameraError) && <Text accessibilityRole="alert" style={ui.error} testID="pair-error">{failure || cameraError}</Text>}
      {scanning && permission?.granted ? <View style={{ gap: 16 }}><CameraView style={{ width: '100%', height: 224, borderRadius: 24, overflow: 'hidden' }} facing="back" barcodeScannerSettings={{barcodeTypes:['qr']}} onBarcodeScanned={({data}) => { if (!barcodeClaimed.current) { barcodeClaimed.current = true; connect(data); } }} onMountError={() => { setScanning(false); setCameraError('Camera could not start. Try again, or paste the pairing link from your computer.'); }} /><Button secondary onPress={() => setScanning(false)} testID="pair-cancel-scan">Cancel scanning</Button></View> : <View style={[ui.card, { padding: 16, gap: 12 }]}><Eyebrow>Another way to connect</Eyebrow><Text style={ui.heading}>Have a pairing link?</Text><Text style={ui.body}>Copy it from the receiver on your computer and paste it here.</Text><TextInput accessibilityLabel="Computer pairing link" testID="pair-link" value={link} onChangeText={setLink} autoCapitalize="none" autoCorrect={false} placeholder="thumble://pair?data=…" placeholderTextColor={colors.secondary} style={ui.input} />
      <Button secondary disabled={!link.trim() || state.phase === 'connecting'} onPress={() => connect(link)} testID="pair-connect-link">{state.phase === 'connecting' ? 'Connecting…' : 'Connect with link'}</Button></View>}
    </View></Columns>
  </Page>;
}
