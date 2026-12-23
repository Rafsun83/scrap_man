import { dhakaToday } from '../src/common/time.js';
import { bearer, createTestApp, makeAdmin, resetData, signIn, type TestContext } from './helpers.js';
import {
  accept,
  arrive,
  createPickup,
  getPickup,
  idem,
  makeCollector,
  makeHousehold,
  north,
  publishRates,
  tomorrow,
  weigh,
} from './pickup-helpers.js';

const codes = (body: { code: string }[]) => body.map((c) => c.code);

describe('Admins manage scrap categories (e2e)', () => {
  let ctx: TestContext;
  let admin: string;
  beforeAll(async () => (ctx = await createTestApp()));
  afterAll(() => ctx.app.close());
  beforeEach(async () => {
    await resetData(ctx);
    admin = (await makeAdmin(ctx, '+8801700000000')).accessToken;
  });

  const add = (body: object, token = admin) => ctx.http().post('/api/v1/admin/categories').set(bearer(token)).send(body);
  const patch = (code: string, body: object, token = admin) =>
    ctx.http().patch(`/api/v1/admin/categories/${code}`).set(bearer(token)).send(body);
  const COPPER = { nameBn: 'তামার তার', nameEn: 'Copper wire', hintBn: 'বিদ্যুতের পুরোনো তার', pricingType: 'PER_KG', icon: 'wire' };

  it('lists hints and the active flag', async () => {
    const res = await ctx.http().get('/api/v1/categories').expect(200);
    expect(res.body[0]).toEqual({
      code: 'IRON',
      nameBn: 'লোহা',
      nameEn: 'Iron',
      hintBn: 'পুরোনো রড, গ্রিল, টিন, ভাঙা আসবাব',
      hintEn: 'Old rods, grilles, tin sheets, broken furniture',
      pricingType: 'PER_KG',
      icon: 'iron',
      isActive: true,
    });
  });

  it('adds a category last, with a code from the English name, and households can sell it once it has a rate', async () => {
    const created = await add(COPPER).expect(201);
    expect(created.body).toEqual({ ...COPPER, code: 'COPPER_WIRE', hintEn: null, isActive: true });

    const list = await ctx.http().get('/api/v1/categories').expect(200);
    expect(codes(list.body).at(-1)).toBe('COPPER_WIRE');
    const a2 = await ctx.http().get('/api/v1/admin/rates').set(bearer(admin)).expect(200);
    expect(a2.body.rates.at(-1)).toMatchObject({ categoryCode: 'COPPER_WIRE', rate: null });

    const household = await makeHousehold(ctx);
    await publishRates(ctx);
    const noRate = await ctx
      .http()
      .post('/api/v1/pickups')
      .set(bearer(household.token))
      .set(idem())
      .send({ addressId: household.addressId, categoryCodes: ['COPPER_WIRE'], weightBand: 'FROM_5_TO_15', slotDate: tomorrow(), slot: 'MORNING' });
    expect(noRate.status).toBe(400);

    await ctx
      .http()
      .put('/api/v1/admin/rates')
      .set(bearer(admin))
      .send({ effectiveDate: dhakaToday(), rates: [{ categoryCode: 'COPPER_WIRE', ratePerKg: 600 }] })
      .expect(204);
    const pickup = await createPickup(ctx, household, { categoryCodes: ['COPPER_WIRE', 'IRON'] });
    expect([...(pickup.categoryCodes as string[])].sort()).toEqual(['COPPER_WIRE', 'IRON']);
  });

  it('refuses a name whose code is taken, and points to restore for a removed one', async () => {
    const taken = await add({ ...COPPER, nameEn: 'iron' }).expect(400);
    expect(taken.body.details).toMatchObject({ existingCode: 'IRON', existingIsActive: true });

    await patch('PLASTIC', { isActive: false }).expect(200);
    const removed = await add({ ...COPPER, nameEn: 'Plastic' }).expect(400);
    expect(removed.body.message).toContain('Restore');
    expect(removed.body.details).toMatchObject({ existingCode: 'PLASTIC', existingIsActive: false });

    const banglaOnly = await add({ ...COPPER, nameEn: 'লোহা' }).expect(400);
    expect(banglaOnly.body.details).toMatchObject({ field: 'nameEn' });
    await add({ ...COPPER, icon: 'rocket' }).expect(400);
    await add({ ...COPPER, pricingType: 'PER_PIECE' }).expect(400);
  });

  it('edits names, hints and icon but never the code or pricing type', async () => {
    const res = await patch('CARTON', { nameEn: 'Cardboard', hintEn: '  ', icon: 'box' }).expect(200);
    expect(res.body).toMatchObject({ code: 'CARTON', nameEn: 'Cardboard', hintEn: null, icon: 'box', nameBn: 'কার্টন' });
    await patch('CARTON', { pricingType: 'ON_INSPECTION' }).expect(400);
    await patch('CARTON', { code: 'BOXES' }).expect(400);
    await patch('CARTON', {}).expect(400);
    await patch('GOLD', { nameEn: 'Gold' }).expect(404);
  });

  it('removing hides a category from lists, rates and new requests; restoring brings it back', async () => {
    await publishRates(ctx);
    await patch('NEWSPAPER', { isActive: false }).expect(200);

    expect(codes((await ctx.http().get('/api/v1/categories').expect(200)).body)).not.toContain('NEWSPAPER');
    const all = await ctx.http().get('/api/v1/categories?includeRemoved=true').expect(200);
    expect(all.body.find((c: { code: string }) => c.code === 'NEWSPAPER')).toMatchObject({ isActive: false, nameBn: 'পুরোনো পত্রিকা' });
    const today = await ctx.http().get('/api/v1/rates/today').expect(200);
    expect(today.body.rates.map((r: { categoryCode: string }) => r.categoryCode)).not.toContain('NEWSPAPER');
    const a2 = await ctx.http().get('/api/v1/admin/rates').set(bearer(admin)).expect(200);
    expect(a2.body.rates.map((r: { categoryCode: string }) => r.categoryCode)).not.toContain('NEWSPAPER');
    await ctx
      .http()
      .put('/api/v1/admin/rates')
      .set(bearer(admin))
      .send({ effectiveDate: dhakaToday(), rates: [{ categoryCode: 'NEWSPAPER', ratePerKg: 31 }] })
      .expect(400);

    const household = await makeHousehold(ctx);
    await expect(createPickup(ctx, household, { categoryCodes: ['NEWSPAPER', 'IRON'] })).rejects.toThrow('400');

    await patch('NEWSPAPER', { isActive: true }).expect(200);
    expect(codes((await ctx.http().get('/api/v1/categories').expect(200)).body)).toEqual([
      'IRON', 'NEWSPAPER', 'PLASTIC', 'CARTON', 'ALUMINIUM', 'ELECTRONICS',
    ]);
  });

  it('a pickup that already lists a removed category can still be weighed at its locked rate', async () => {
    await publishRates(ctx);
    const household = await makeHousehold(ctx);
    const collector = await makeCollector(ctx, { at: north(200) });
    const pickup = await createPickup(ctx, household);
    await accept(ctx, collector, pickup.id).expect(200);
    await patch('NEWSPAPER', { isActive: false }).expect(200);
    await arrive(ctx, household, collector, pickup.id);
    const weighed = await weigh(ctx, collector, pickup.id);
    expect(weighed.status).toBe(200);
    const view = await getPickup(ctx, household.token, pickup.id).expect(200);
    expect(view.body.lines.find((l: { categoryCode: string }) => l.categoryCode === 'NEWSPAPER')).toMatchObject({ rate: 30, kg: 5 });
  });

  it('refuses to remove the last active category', async () => {
    for (const code of ['IRON', 'NEWSPAPER', 'PLASTIC', 'CARTON', 'ALUMINIUM']) await patch(code, { isActive: false }).expect(200);
    const last = await patch('ELECTRONICS', { isActive: false }).expect(400);
    expect(last.body.message).toContain('last item');
  });

  it('allows only admins', async () => {
    const household = await signIn(ctx, '+8801755555555');
    expect((await add(COPPER, household.accessToken)).status).toBe(403);
    expect((await patch('IRON', { nameEn: 'Steel' }, household.accessToken)).status).toBe(403);
  });
});
