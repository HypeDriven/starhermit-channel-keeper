export default async ({ page, shot, click, key }) => {
  await click(720, 450, 'center'); await shot();
  await key('Enter'); await shot('after enter');
};
